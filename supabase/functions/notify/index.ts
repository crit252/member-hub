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
    const { data: me } = await db.from("profiles").select("id, role, active, full_name, badge_number, created_at").eq("id", user.id).single();
    if (!me?.active) return json({ error: "Not an active member" }, 403);
    const isBoard = me.role === "board" || me.role === "admin";
    const isAdmin = me.role === "admin";

    const { type, id } = await req.json();
    let audience: "all" | "board" | "admins" | "user" | "users" | "people" = "all";
    let target: string | null = null;
    let targets: string[] = [];
    let msg: { title: string; body: string; url: string; tag?: string };

    if (type === "new_member") {
      // Sent by the new member's own app right after they join with an invite code.
      if (Date.now() - new Date(me.created_at).getTime() > 15 * 60 * 1000) return json({ error: "Not allowed" }, 403);
      const { data: inv } = await db.from("invite_codes").select("created_by, role").eq("used_by", me.id).maybeSingle();
      let by = "";
      if (inv?.created_by) { const { data: p } = await db.from("profiles").select("full_name").eq("id", inv.created_by).maybeSingle(); by = p?.full_name ?? ""; }
      audience = "admins";
      msg = { title: "👋 New member joined", body: `${me.full_name}${me.badge_number ? " (#" + me.badge_number + ")" : ""}${inv && inv.role !== "member" ? " as " + inv.role : ""}${by ? " · invited by " + by : ""}`, url: "#/admin/members", tag: "join-" + me.id };
    } else if (type === "announcement") {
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
    } else if (type === "survey") {
      if (!isBoard) return json({ error: "Not allowed" }, 403);
      const { data: v } = await db.from("surveys").select("title, status").eq("id", id).single();
      if (!v || v.status !== "open") return json({ error: "Not found" }, 404);
      msg = { title: "📋 New survey", body: v.title + " · anonymous, a few minutes", url: "#/surveys/" + id, tag: "survey-" + id };
    } else if (type === "bargain") {
      const { data: mine } = await db.from("bargain_suggestions").select("created_at").eq("author_id", me.id).eq("status", "pending").order("created_at", { ascending: false }).limit(1);
      if (!mine?.length || !recent(mine[0].created_at)) return json({ error: "Not allowed" }, 403);
      audience = "board";
      msg = { title: "🤝 New bargaining suggestion", body: "A member sent a 2027 bargaining suggestion. Waiting for board review.", url: "#/bargain/review", tag: "bargain" };
    } else if (type === "board_message") {
      // A member wrote to the board. Only allowed right after they actually posted in their own thread.
      const { data: t } = await db.from("threads").select("member_id, subject, to_user, to_exec").eq("id", id).single();
      const { data: last } = await db.from("thread_messages").select("sender_id, created_at").eq("thread_id", id).order("created_at", { ascending: false }).limit(1).single();
      if (!t || t.member_id !== me.id || !last || last.sender_id !== me.id || !recent(last.created_at)) return json({ error: "Not allowed" }, 403);
      // Sent to one board member: notify only them, unless they've left the board.
      let direct = false;
      if (t.to_user) {
        const { data: r } = await db.from("profiles").select("role, active").eq("id", t.to_user).maybeSingle();
        direct = !!r && r.active && (r.role === "board" || r.role === "admin");
      }
      // Sent to the executive board: only the President, Vice President, Secretary and Treasurer (whole board if none hold those titles).
      let execIds: string[] = [];
      if (!direct && t.to_exec) {
        const { data: bd } = await db.from("profiles").select("id, title").eq("active", true).in("role", ["board", "admin"]);
        const execT = (x: string | null) => ["president", "vice president", "secretary", "treasurer", "secretary treasurer"].includes((x ?? "").replace(/[^A-Za-z]+/g, " ").trim().toLowerCase());
        execIds = (bd ?? []).filter((b: { title: string | null }) => execT(b.title)).map((b: { id: string }) => b.id);
      }
      if (direct) { audience = "users"; targets = [t.to_user]; } else if (execIds.length) { audience = "users"; targets = execIds; } else audience = "board";
      msg = { title: direct ? "New message for you" : execIds.length ? "New message for the executive board" : "New message for the board", body: `${me.full_name}: ${t.subject}`, url: "#/board/" + id, tag: "thread-" + id };
    } else if (type === "board_chat") {
      // A board member posted in board chat. Notify the rest of the board, except anyone who muted the topic.
      if (!isBoard) return json({ error: "Not allowed" }, 403);
      const { data: post } = await db.from("board_posts").select("topic_id, author_id, body, created_at, poll_options").eq("id", id).single();
      if (!post || post.author_id !== me.id || !recent(post.created_at)) return json({ error: "Not allowed" }, 403);
      const { data: topic } = await db.from("board_topics").select("title, audience").eq("id", post.topic_id).single();
      const { data: muted } = await db.from("board_reads").select("user_id").eq("topic_id", post.topic_id).eq("muted", true);
      const { data: everyone } = await db.from("profiles").select("id, title").eq("active", true).in("role", ["board", "admin"]);
      // Executive board topics only go to the President, Vice President, Secretary and Treasurer.
      const execTitle = (t: string | null) => ["president", "vice president", "secretary", "treasurer", "secretary treasurer"].includes((t ?? "").trim().replace(/[^A-Za-z]+/g, " ").trim().toLowerCase());
      const isExecTopic = topic?.audience === "exec";
      if (isExecTopic && !execTitle((everyone ?? []).find((b: { id: string }) => b.id === me.id)?.title ?? null)) return json({ error: "Not allowed" }, 403);
      const board = (everyone ?? []).filter((b: { title: string | null }) => !isExecTopic || execTitle(b.title));
      const skip = new Set([me.id, ...(muted ?? []).map((m: { user_id: string }) => m.user_id)]);
      audience = "users"; targets = (board ?? []).map((b: { id: string }) => b.id).filter((x: string) => !skip.has(x));
      if (!targets.length) return json({ sent: 0 });
      msg = { title: `${isExecTopic ? "Executive board" : "Board chat"}: ${short(topic?.title ?? "", 60)}`, body: `${me.full_name}: ${post.poll_options ? "📊 Poll: " : ""}${short(post.body, 120)}`, url: "#/boardchat/" + post.topic_id, tag: "bchat-" + post.topic_id };
    } else if (type === "board_vote" || type === "board_vote_result") {
      // A board vote was started, or just closed. Goes to everyone who votes on it.
      if (!isBoard) return json({ error: "Not allowed" }, 403);
      const { data: v } = await db.from("board_votes").select("title, audience, created_by, created_at, status, closed_at, result, options").eq("id", id).single();
      if (!v) return json({ error: "Not found" }, 404);
      const { data: everyone } = await db.from("profiles").select("id, title").eq("active", true).in("role", ["board", "admin"]);
      const execTitle = (t: string | null) => ["president", "vice president", "secretary", "treasurer", "secretary treasurer"].includes((t ?? "").trim().replace(/[^A-Za-z]+/g, " ").trim().toLowerCase());
      const anyExec = (everyone ?? []).some((b: { title: string | null }) => execTitle(b.title));
      const voters = (everyone ?? []).filter((b: { title: string | null }) => v.audience !== "exec" || !anyExec || execTitle(b.title)).map((b: { id: string }) => b.id);
      if (!voters.includes(me.id)) return json({ error: "Not allowed" }, 403);
      const ex = v.audience === "exec" ? "Executive board vote" : "Board vote";
      if (type === "board_vote") {
        if (v.created_by !== me.id || !recent(v.created_at)) return json({ error: "Not allowed" }, 403);
        msg = { title: `🗳️ ${ex}: please vote`, body: `${short(v.title, 100)} · from ${me.full_name}`, url: "#/bvotes/" + id, tag: "bvote-" + id };
      } else {
        if (v.status !== "closed" || !v.closed_at || !recent(v.closed_at)) return json({ error: "Not allowed" }, 403);
        const { data: ballots } = await db.from("board_vote_ballots").select("choice").eq("vote_id", id);
        const tally = (v.options as string[]).map((o, i) => `${(ballots ?? []).filter((b: { choice: number }) => b.choice === i).length} ${o}`).join(", ");
        msg = { title: `🗳️ ${ex} closed: ${short(v.result ?? "", 40)}`, body: `${short(v.title, 90)} · ${tally}`, url: "#/bvotes/" + id, tag: "bvote-" + id };
      }
      audience = "users"; targets = voters.filter((x: string) => x !== me.id || type === "board_vote_result");
      if (!targets.length) return json({ sent: 0 });
    } else if (type === "dm_new") {
      // A board member's new message to one or more members (id = the send's batch id).
      if (!isBoard) return json({ error: "Not allowed" }, 403);
      const { data: ts } = await db.from("dm_threads").select("id, created_at").eq("batch_id", id).eq("sender_id", me.id);
      if (!ts?.length || !recent(ts[0].created_at)) return json({ error: "Not found" }, 404);
      const { data: mem } = await db.from("dm_members").select("thread_id, user_id").in("thread_id", ts.map((t: { id: string }) => t.id));
      audience = "people"; targets = [...new Set((mem ?? []).map((m: { user_id: string }) => m.user_id).filter((u: string) => u !== me.id))];
      // The message text stays off the lock screen.
      msg = { title: "✉️ New message from the board", body: "Open the app to read it.", url: ts.length === 1 ? "#/inbox/" + ts[0].id : "#/inbox", tag: "dm-" + id };
    } else if (type === "dm_reply") {
      const { data: m } = await db.from("dm_messages").select("thread_id, author_id, created_at").eq("id", id).single();
      if (!m || m.author_id !== me.id || !recent(m.created_at)) return json({ error: "Not allowed" }, 403);
      const { data: t } = await db.from("dm_threads").select("subject").eq("id", m.thread_id).single();
      const { data: mem } = await db.from("dm_members").select("user_id").eq("thread_id", m.thread_id);
      audience = "people"; targets = (mem ?? []).map((x: { user_id: string }) => x.user_id).filter((u: string) => u !== me.id);
      msg = { title: "✉️ New reply", body: short(t?.subject ?? ""), url: "#/inbox/" + m.thread_id, tag: "dm-" + m.thread_id };
    } else if (type === "board_reply") {
      if (!isBoard) return json({ error: "Not allowed" }, 403);
      const { data: t } = await db.from("threads").select("member_id, subject").eq("id", id).single();
      if (!t) return json({ error: "Not found" }, 404);
      audience = "user"; target = t.member_id;
      msg = { title: "The board replied to you", body: t.subject, url: "#/board/" + id, tag: "thread-" + id };
    } else if (type === "event") {
      if (!isBoard) return json({ error: "Not allowed" }, 403);
      const { data: e } = await db.from("events").select("title, starts_at, all_day, location, audience").eq("id", id).single();
      if (!e) return json({ error: "Not found" }, 404);
      const when = new Date(e.starts_at).toLocaleString("en-US", { timeZone: "America/Detroit", weekday: "short", month: "short", day: "numeric", ...(e.all_day ? {} : { hour: "numeric", minute: "2-digit" }) });
      if (e.audience === "board") audience = "board";
      msg = { title: (e.audience === "board" ? "📅 Board only: " : "📅 ") + e.title, body: when + (e.location ? " · " + e.location : ""), url: "#/events", tag: "event-" + id };
    } else if (type === "ia_request" || type === "ia_covered" || type === "ia_nobody") {
      // IA rep coverage. The member's name is never put in a notification.
      if (!isBoard) return json({ error: "Not allowed" }, 403);
      const { data: c } = await db.from("ia_cases").select("rep_id, rep_name, nature, interview_at, coverage_requested_by, coverage_requested_at").eq("id", id).single();
      if (!c) return json({ error: "Not found" }, 404);
      const { data: reqs } = await db.from("ia_rep_requests").select("user_id, response, asked_at, responded_at").eq("case_id", id);
      const when = c.interview_at
        ? new Date(c.interview_at).toLocaleString("en-US", { timeZone: "America/Detroit", weekday: "short", month: "numeric", day: "numeric", hour: "numeric", minute: "2-digit" })
        : "Date not set";
      const what = when + (c.nature ? " – " + short(c.nature, 80) : "");
      const mine = (reqs ?? []).find((r) => r.user_id === me.id);
      audience = "users";
      if (type === "ia_request") {
        if (c.coverage_requested_by !== me.id || !c.coverage_requested_at || !recent(c.coverage_requested_at)) return json({ error: "Not allowed" }, 403);
        targets = (reqs ?? []).filter((r) => r.response === "pending" && recent(r.asked_at)).map((r) => r.user_id);
        msg = { title: "🛡️ IA needs a rep. Can you cover?", body: what, url: "#/discipline/" + id, tag: "ia-" + id };
      } else if (type === "ia_covered") {
        if (c.rep_id !== me.id || mine?.response !== "accepted" || !recent(mine.responded_at)) return json({ error: "Not allowed" }, 403);
        targets = [c.coverage_requested_by, ...(reqs ?? []).map((r) => r.user_id)].filter((u): u is string => !!u && u !== me.id);
        msg = { title: "✅ IA covered by " + (c.rep_name || me.full_name), body: what, url: "#/discipline/" + id, tag: "ia-" + id };
      } else {
        const pending = (reqs ?? []).some((r) => r.response === "pending");
        if (c.rep_id || pending || mine?.response !== "declined" || !recent(mine.responded_at) || !c.coverage_requested_by) return json({ error: "Not allowed" }, 403);
        targets = [c.coverage_requested_by];
        msg = { title: "⚠️ No one asked can cover this IA", body: what + ". Open it to ask the whole board.", url: "#/discipline/" + id, tag: "ia-" + id };
      }
      targets = [...new Set(targets)];
      if (!targets.length) return json({ sent: 0, removed: 0 });
    } else if (type === "moderation") {
      const { data: mine } = await db.from("posts").select("created_at").eq("author_id", me.id).eq("status", "pending").order("created_at", { ascending: false }).limit(1);
      if (!mine?.length || !recent(mine[0].created_at)) return json({ error: "Not allowed" }, 403);
      audience = "admins";
      msg = { title: "Post waiting for approval", body: "A member submitted a Message Board post for review.", url: "#/admin/moderation", tag: "moderation" };
    } else {
      return json({ error: "Unknown type" }, 400);
    }

    // Who receives it?
    let q = db.from("push_subscriptions").select("id, user_id, endpoint, p256dh, auth, profiles!inner(role, active)").eq("profiles.active", true);
    if (audience === "board") q = q.in("profiles.role", ["board", "admin"]);
    if (audience === "admins") q = q.eq("profiles.role", "admin");
    if (audience === "user") q = q.eq("user_id", target!);
    if (audience === "users") q = q.in("user_id", targets).in("profiles.role", ["board", "admin"]);
    // Specific people of any role (board-to-member messages).
    if (audience === "people") { if (!targets.length) return json({ sent: 0 }); q = q.in("user_id", targets); }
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
