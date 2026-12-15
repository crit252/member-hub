// Supabase Edge Function: "notify"
// Sends push notifications to members' phones.
// The app calls this with { type, id }. This function decides who receives
// what and writes the text itself, so nobody can send arbitrary messages.
//
// Secrets needed (Supabase → Edge Functions → Secrets):
//   VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY   (from the app: More → Admin → Notifications setup)
//   VAPID_SUBJECT (optional)              e.g. mailto:board@yourunion.org
// SUPABASE_URL, SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY are provided automatically.

import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

const URL_ = Deno.env.get("SUPABASE_URL")!;
const ANON = Deno.env.get("SUPABASE_ANON_KEY")!;
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
webpush.setVapidDetails(
  Deno.env.get("VAPID_SUBJECT") || "mailto:admin@example.org",
  Deno.env.get("VAPID_PUBLIC_KEY")!,
  Deno.env.get("VAPID_PRIVATE_KEY")!,
);

const recent = (iso: string, minutes = 5) => Date.now() - new Date(iso).getTime() < minutes * 60_000;
const short = (s: string, n = 140) => (s.length > n ? s.slice(0, n - 1) + "…" : s);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    // Who is calling?
    const userClient = createClient(URL_, ANON, { global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } } });
    const { data: { user } } = await userClient.auth.getUser();
    if (!user) return json({ error: "Not signed in" }, 401);

    const db = createClient(URL_, SERVICE);
    const { data: me } = await db.from("profiles").select("id, role, active, full_name").eq("id", user.id).single();
    if (!me?.active) return json({ error: "Not an active member" }, 403);
    const isBoard = me.role === "board" || me.role === "admin";
    const isAdmin = me.role === "admin";

    const { type, id } = await req.json();
    let audience: "all" | "board" | "admins" | "user" = "all";
    let target: string | null = null;
    let msg: { title: string; body: string; url: string; tag?: string };

    if (type === "announcement") {
      if (!isBoard) return json({ error: "Not allowed" }, 403);
      const { data: a } = await db.from("announcements").select("title, body").eq("id", id).single();
      if (!a) return json({ error: "Not found" }, 404);
      msg = { title: "📢 " + a.title, body: short(a.body), url: "#/home", tag: "ann-" + id };
    } else if (type === "poll") {
      if (!isAdmin) return json({ error: "Not allowed" }, 403);
      const { data: p } = await db.from("polls").select("title, opens_at, closes_at").eq("id", id).single();
      if (!p) return json({ error: "Not found" }, 404);
      const later = new Date(p.opens_at) > new Date();
      msg = { title: later ? "🗳️ Vote scheduled" : "🗳️ New vote is open", body: p.title, url: "#/votes/" + id, tag: "poll-" + id };
    } else if (type === "board_message") {
      // A member wrote to the board. Only allowed right after they actually posted in their own thread.
      const { data: t } = await db.from("threads").select("member_id, subject").eq("id", id).single();
      const { data: last } = await db.from("thread_messages").select("sender_id, created_at").eq("thread_id", id).order("created_at", { ascending: false }).limit(1).single();
      if (!t || t.member_id !== me.id || !last || last.sender_id !== me.id || !recent(last.created_at)) return json({ error: "Not allowed" }, 403);
      audience = "board";
      msg = { title: "New message for the board", body: `${me.full_name}: ${t.subject}`, url: "#/board/" + id, tag: "thread-" + id };
    } else if (type === "board_reply") {
      if (!isBoard) return json({ error: "Not allowed" }, 403);
      const { data: t } = await db.from("threads").select("member_id, subject").eq("id", id).single();
      if (!t) return json({ error: "Not found" }, 404);
      audience = "user"; target = t.member_id;
      msg = { title: "The board replied to you", body: t.subject, url: "#/board/" + id, tag: "thread-" + id };
    } else if (type === "event") {
      if (!isBoard) return json({ error: "Not allowed" }, 403);
      const { data: e } = await db.from("events").select("title, starts_at, all_day, location").eq("id", id).single();
      if (!e) return json({ error: "Not found" }, 404);
      const when = new Date(e.starts_at).toLocaleString("en-US", { timeZone: "America/Detroit", weekday: "short", month: "short", day: "numeric", ...(e.all_day ? {} : { hour: "numeric", minute: "2-digit" }) });
      msg = { title: "📅 " + e.title, body: when + (e.location ? " · " + e.location : ""), url: "#/events", tag: "event-" + id };
    } else if (type === "moderation") {
      const { data: mine } = await db.from("posts").select("created_at").eq("author_id", me.id).eq("status", "pending").order("created_at", { ascending: false }).limit(1);
      if (!mine?.length || !recent(mine[0].created_at)) return json({ error: "Not allowed" }, 403);
      audience = "admins";
      msg = { title: "Post waiting for approval", body: "A member submitted a community post for review.", url: "#/admin/moderation", tag: "moderation" };
    } else {
      return json({ error: "Unknown type" }, 400);
    }

    // Who receives it?
    let q = db.from("push_subscriptions").select("id, user_id, endpoint, p256dh, auth, profiles!inner(role, active)").eq("profiles.active", true);
    if (audience === "board") q = q.in("profiles.role", ["board", "admin"]);
    if (audience === "admins") q = q.eq("profiles.role", "admin");
    if (audience === "user") q = q.eq("user_id", target!);
    const { data: subs, error } = await q;
    if (error) throw error;

    const payload = JSON.stringify(msg);
    let sent = 0, removed = 0;
    await Promise.allSettled((subs ?? []).filter((s) => s.user_id !== me.id || audience === "user").map(async (s) => {
      try {
        await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { TTL: 60 * 60 * 24 });
        sent++;
      } catch (e) {
        const code = (e as { statusCode?: number }).statusCode;
        if (code === 404 || code === 410) { await db.from("push_subscriptions").delete().eq("id", s.id); removed++; }
      }
    }));
    return json({ sent, removed });
  } catch (e) {
    console.error(e);
    return json({ error: String((e as Error).message ?? e) }, 500);
  }
});
