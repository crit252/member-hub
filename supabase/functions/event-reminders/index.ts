// Supabase Edge Function: "event-reminders"
// Runs on a schedule (every hour, set up with pg_cron). Sends a push reminder
// about one day before each event that was posted more than a day ahead.
// Board-only events remind the board only. Each event is reminded once;
// changing an event's date or time lets it be reminded again.
//
// Also closes board votes whose deadline passed (and tells the board the result),
// and sends each member a "happy birthday" notification at about 8 AM Michigan time.
//
// Called only by the database scheduler with the x-cron-secret header,
// which must match the CRON_SECRET function secret. Deploy with verify_jwt = false.

import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";

const SECRET = Deno.env.get("CRON_SECRET") ?? "";
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
webpush.setVapidDetails(
  Deno.env.get("VAPID_SUBJECT") || "mailto:admin@example.org",
  Deno.env.get("VAPID_PUBLIC_KEY")!,
  Deno.env.get("VAPID_PRIVATE_KEY")!,
);
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { "Content-Type": "application/json" } });

function sameSecret(a: string, b: string) {
  if (!a || !b || a.length !== b.length) return false;
  let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

Deno.serve(async (req) => {
  if (req.method !== "POST" || !sameSecret(req.headers.get("x-cron-secret") ?? "", SECRET)) return json({ error: "Not allowed" }, 403);
  try {
    const now = new Date(), in24 = new Date(now.getTime() + 24 * 3600_000);
    const { data: events, error } = await db.from("events")
      .select("id, title, starts_at, all_day, location, audience, created_at")
      .is("reminded_at", null).gt("starts_at", now.toISOString()).lte("starts_at", in24.toISOString());
    if (error) throw error;
    let sent = 0, removed = 0, reminded = 0;
    for (const e of events ?? []) {
      // Claim it first so two runs can't both send.
      const { data: claimed } = await db.from("events").update({ reminded_at: now.toISOString() }).eq("id", e.id).is("reminded_at", null).select("id");
      if (!claimed?.length) continue;
      // Posted less than a day ahead: the "new event" notification already covered it.
      if (new Date(e.starts_at).getTime() - new Date(e.created_at).getTime() < 24 * 3600_000) continue;
      reminded++;
      const when = new Date(e.starts_at).toLocaleString("en-US", { timeZone: "America/Detroit", weekday: "short", month: "short", day: "numeric", ...(e.all_day ? {} : { hour: "numeric", minute: "2-digit" }) });
      const msg = { title: (e.audience === "board" ? "⏰ Board only, tomorrow: " : "⏰ Tomorrow: ") + e.title, body: when + (e.location ? " · " + e.location : ""), url: "#/events", tag: "event-" + e.id };
      let q = db.from("push_subscriptions").select("id, endpoint, p256dh, auth, profiles!inner(role, active)").eq("profiles.active", true);
      if (e.audience === "board") q = q.in("profiles.role", ["board", "admin"]);
      const { data: subs } = await q;
      await Promise.allSettled((subs ?? []).map(async (s) => {
        try { await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify(msg), { TTL: 60 * 60 * 12 }); sent++; }
        catch (err) {
          const code = (err as { statusCode?: number }).statusCode;
          if (code === 404 || code === 410) { await db.from("push_subscriptions").delete().eq("id", s.id); removed++; }
        }
      }));
    }
    const birthdays = await sendBirthdays(now);
    const boardVotes = await closeBoardVotes();
    return json({ checked: events?.length ?? 0, reminded, sent, removed, birthdays, boardVotes });
  } catch (e) {
    console.error(e);
    return json({ error: String((e as Error).message ?? e) }, 500);
  }
});

// Birthday messages: once a day, in the 8 AM hour (Michigan time), to each active member
// whose birthday is today. Feb 29 birthdays are celebrated on Feb 28 in other years.
async function sendBirthdays(now: Date) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: "America/Detroit", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23" })
    .formatToParts(now).map(p => [p.type, p.value]));
  if (+parts.hour !== 8) return 0;
  const y = +parts.year, md = `${parts.month}-${parts.day}`, today = `${y}-${md}`;
  const leap = new Date(Date.UTC(y, 1, 29)).getUTCMonth() === 1;
  const { data: rows, error } = await db.from("member_private")
    .select("user_id, birth_date, bday_sent_on, profiles!inner(full_name, preferred_name, active)")
    .eq("profiles.active", true).not("birth_date", "is", null);
  if (error) throw error;
  let n = 0;
  for (const r of rows ?? []) {
    const b = String(r.birth_date).slice(5);
    if (!(b === md || (!leap && md === "02-28" && b === "02-29"))) continue;
    if (r.bday_sent_on === today) continue;
    const { data: claimed } = await db.from("member_private").update({ bday_sent_on: today }).eq("user_id", r.user_id)
      .or(`bday_sent_on.is.null,bday_sent_on.neq.${today}`).select("user_id");
    if (!claimed?.length) continue;
    const p = r.profiles as unknown as { full_name: string; preferred_name: string | null };
    const first = ((p.preferred_name || "").trim() || (p.full_name || "").trim()).split(" ")[0] || "there";
    const msg = { title: `🎂 Happy birthday, ${first}!`, body: "Wishing you a great day. From your KCSO FOPLC.", url: "#/home", tag: "bday-" + today };
    const { data: subs } = await db.from("push_subscriptions").select("id, endpoint, p256dh, auth").eq("user_id", r.user_id);
    await Promise.allSettled((subs ?? []).map(async (s) => {
      try { await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify(msg), { TTL: 60 * 60 * 12 }); }
      catch (err) { const code = (err as { statusCode?: number }).statusCode; if (code === 404 || code === 410) await db.from("push_subscriptions").delete().eq("id", s.id); }
    }));
    n++;
  }
  return n;
}

// Board votes past their deadline: close them and send the result to everyone who voted on it.
async function closeBoardVotes() {
  const { data: ids, error } = await db.rpc("board_votes_close_expired");
  if (error) throw error;
  const execTitle = (t: string | null) => ["president", "vice president", "secretary", "treasurer", "secretary treasurer"].includes((t ?? "").trim().replace(/[^A-Za-z]+/g, " ").trim().toLowerCase());
  for (const id of (ids ?? []) as string[]) {
    const { data: v } = await db.from("board_votes").select("title, audience, result, options").eq("id", id).single();
    if (!v) continue;
    const { data: ballots } = await db.from("board_vote_ballots").select("choice").eq("vote_id", id);
    const { data: everyone } = await db.from("profiles").select("id, title").eq("active", true).in("role", ["board", "admin"]);
    const anyExec = (everyone ?? []).some((b: { title: string | null }) => execTitle(b.title));
    const voters = (everyone ?? []).filter((b: { title: string | null }) => v.audience !== "exec" || !anyExec || execTitle(b.title)).map((b: { id: string }) => b.id);
    const tally = (v.options as string[]).map((o, i) => `${(ballots ?? []).filter((b: { choice: number }) => b.choice === i).length} ${o}`).join(", ");
    const msg = { title: `🗳️ ${v.audience === "exec" ? "Executive board vote" : "Board vote"} closed: ${v.result}`, body: `${String(v.title).slice(0, 90)} · ${tally}`, url: "#/bvotes/" + id, tag: "bvote-" + id };
    if (!voters.length) continue;
    const { data: subs } = await db.from("push_subscriptions").select("id, endpoint, p256dh, auth").in("user_id", voters);
    await Promise.allSettled((subs ?? []).map(async (s) => {
      try { await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify(msg), { TTL: 60 * 60 * 12 }); }
      catch (err) { const code = (err as { statusCode?: number }).statusCode; if (code === 404 || code === 410) await db.from("push_subscriptions").delete().eq("id", s.id); }
    }));
  }
  return (ids ?? []).length;
}
