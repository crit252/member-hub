// Live backend: talks to your Supabase project.
const C = window.APP_CONFIG;
const sb = window.supabase.createClient(C.supabaseUrl, C.supabaseAnonKey, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: "implicit" }
});

function check({ data, error }) {
  if (error) throw new Error(friendly(error.message || String(error)));
  return data;
}
function friendly(msg) {
  if (/PHONE_REQUIRED/i.test(msg)) return "Please enter your mobile phone number.";
  if (/EMAIL_REQUIRED/i.test(msg)) return "Please enter your email address.";
  if (/INVALID_INVITE/i.test(msg)) return "That invite code isn't valid or has already been used.";
  if (/Database error saving new user/i.test(msg)) return "We couldn't create your account. Check that your mobile phone and email are filled in and that your invite code hasn't been used.";
  if (/Invalid login credentials/i.test(msg)) return "Email or password is incorrect.";
  if (/User already registered/i.test(msg)) return "An account with this email already exists. Try signing in or resetting your password.";
  if (/Password should be at least/i.test(msg)) return "Password must be at least 8 characters.";
  if (/EMAIL_LINK_REQUIRED/.test(msg)) return "For security, open the voting link we email you, then vote within 30 minutes.";
  if (/only request this after|For security purposes/i.test(msg)) return "A voting link was just sent. For security you can request another in about a minute.";
  if (/Signups not allowed for otp|User not found/i.test(msg)) return "We couldn't send a link to the email on your account. Please contact the board.";
  if (/rate limit/i.test(msg)) return "Too many attempts. Please wait a few minutes and try again.";
  if (/Failed to fetch|NetworkError/i.test(msg)) return "Can't reach the server. Check your internet connection.";
  return msg.replace(/^.*?ERROR:\s*/, "");
}

let uid = null;
function listApi(table, order) {
  return {
    async list() { return check(await order(sb.from(table).select("*"))); },
    async save(row) {
      const { id, ...f } = row;
      if (!id) { check(await sb.from(table).insert(f)); return; }
      const rows = check(await sb.from(table).update(f).eq("id", id).select("id"));
      if (!rows.length) throw new Error("Only board members can change this.");
    },
    async remove(id) { const rows = check(await sb.from(table).delete().eq("id", id).select("id")); if (!rows.length) throw new Error("Only board members can delete this."); }
  };
}
let token = null;
// Read the "amr" claim of the current sign-in: how and when this session was opened.
function amr() {
  try { return JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).amr || []; } catch { return []; }
}

export const api = {
  mode: "live",

  async init(onChange) {
    const { data } = await sb.auth.getSession();
    uid = data.session?.user?.id || null; token = data.session?.access_token || null;
    sb.auth.onAuthStateChange((event, session) => {
      uid = session?.user?.id || null; token = session?.access_token || null;
      onChange(event, session);
    });
    return data.session;
  },
  async signIn(email, password) { check(await sb.auth.signInWithPassword({ email: email.trim(), password })); },
  async signOut() { await sb.auth.signOut(); },
  async checkInvite(code) { return check(await sb.rpc("check_invite", { p_code: code })); },
  async checkSeniority(code, name, date) { return check(await sb.rpc("check_seniority", { p_code: code, p_name: name, p_date: date })); },
  async mySeniority(date, save) { return check(await sb.rpc("my_seniority", { p_date: date, p_save: !!save })); },
  async signUp({ code, email, password, full_name, preferred_name, phone, badge_number, seniority_date, birth_date }) {
    const data = check(await sb.auth.signUp({
      email: email.trim(), password,
      options: { data: { invite_code: code.trim().toUpperCase(), full_name, preferred_name, phone, badge_number, seniority_date, birth_date },
                 emailRedirectTo: location.origin + location.pathname }
    }));
    return { needsConfirm: !data.session };
  },
  async resetPassword(email) {
    check(await sb.auth.resetPasswordForEmail(email.trim(), { redirectTo: location.origin + location.pathname }));
  },
  async updatePassword(password) { check(await sb.auth.updateUser({ password })); },

  async me() {
    const p = check(await sb.from("profiles").select("*").eq("id", uid).maybeSingle());
    if (p) { const { data } = await sb.from("member_private").select("birth_date").eq("user_id", uid).maybeSingle(); p.birth_date = data?.birth_date || null; }
    return p;
  },
  async setBirthDate(d) { check(await sb.rpc("set_birth_date", { p_date: d })); },
  bvotes: {
    async list() { return check(await sb.rpc("board_votes_list")) || []; },
    async get(id) {
      const v = check(await sb.from("board_votes").select("*").eq("id", id).maybeSingle());
      if (!v) return null;
      v.ballots = check(await sb.from("board_vote_ballots").select("user_id, choice, cast_at").eq("vote_id", id));
      return v;
    },
    async myBallots() { return check(await sb.from("board_vote_ballots").select("vote_id, choice").eq("user_id", uid)); },
    async create(f) { return check(await sb.rpc("board_vote_create", { p_title: f.title, p_description: f.description, p_options: f.options, p_audience: f.audience, p_closes_at: f.closes_at })); },
    async cast(id, choice) { return check(await sb.rpc("board_vote_cast", { p_id: id, p_choice: choice })); },
    async close(id) { return check(await sb.rpc("board_vote_close", { p_id: id })); },
    async share(id, on) { check(await sb.rpc("board_vote_share", { p_id: id, p_share: on })); },
    async decisions() { return check(await sb.rpc("board_decisions")) || []; },
  },
  async alertStatus() { return check(await sb.rpc("alert_status")) || []; },
  async birthdaysToday() { return check(await sb.rpc("birthdays_today")) || []; },
  async birthDateOf(id) { const { data } = await sb.from("member_private").select("birth_date").eq("user_id", id).maybeSingle(); return data?.birth_date || null; },
  async updateMe(fields) {
    check(await sb.from("profiles").update({ full_name: fields.full_name, preferred_name: fields.preferred_name || null, phone: fields.phone }).eq("id", uid));
  },
  async directoryNames() { return check(await sb.from("member_directory").select("*")); },
  avatar: {
    async urls(paths) {
      paths = [...new Set(paths.filter(Boolean))]; if (!paths.length) return {};
      const r = check(await sb.storage.from("people").createSignedUrls(paths, 3600));
      return Object.fromEntries(r.filter(x => x.signedUrl).map(x => [x.path, x.signedUrl]));
    },
    async set(blob, oldPath) {
      let path = null;
      if (blob) { path = `members/${uid}/${Date.now()}.jpg`; check(await sb.storage.from("people").upload(path, blob, { contentType: "image/jpeg" })); }
      check(await sb.rpc("set_my_avatar", { p_path: path }));
      if (oldPath) await sb.storage.from("people").remove([oldPath]);
      return path;
    }
  },

  announcements: {
    async list() { return check(await sb.from("announcements").select("*").order("pinned", { ascending: false }).order("created_at", { ascending: false }).limit(100)); },
    async create(a) { return check(await sb.from("announcements").insert({ title: a.title, body: a.body, pinned: !!a.pinned }).select().single()); },
    async remove(id) { check(await sb.from("announcements").delete().eq("id", id)); },
    async setPinned(id, pinned) { check(await sb.from("announcements").update({ pinned }).eq("id", id)); }
  },

  bargain: {
    async list() { return check(await sb.rpc("bargain_list", { p_cycle: "2027" })); },
    async mine() { return check(await sb.from("bargain_suggestions").select("id, body, status, review_note, created_at").eq("author_id", uid).eq("cycle", "2027").eq("author_hidden", false).order("created_at", { ascending: false })); },
    async stats() { return check(await sb.rpc("bargain_stats", { p_cycle: "2027" })); },
    async clearMine(id) { return check(await sb.rpc("bargain_clear_mine", { p_id: id || null })); },
    async withdraw(id) { check(await sb.from("bargain_suggestions").delete().eq("id", id).eq("status", "pending")); },
    async submit(body) { check(await sb.from("bargain_suggestions").insert({ body, author_id: uid })); },
    async agree(id, on) { return check(await sb.rpc("bargain_agree", { p_id: id, p_on: on })); },
    async all() {
      const [s, c] = await Promise.all([sb.from("bargain_suggestions").select("*").eq("cycle", "2027").order("created_at", { ascending: false }), sb.rpc("bargain_agree_counts", { p_cycle: "2027" })]);
      const n = new Map(check(c).map(x => [x.id, x.agrees])); return check(s).map(x => ({ ...x, agrees: n.get(x.id) || 0 }));
    },
    async pendingCount() { const { count, error } = await sb.from("bargain_suggestions").select("id", { count: "exact", head: true }).eq("cycle", "2027").eq("status", "pending"); if (error) throw error; return count || 0; },
    async review(id, f) { check(await sb.from("bargain_suggestions").update(f).eq("id", id)); },
    async remove(id) { check(await sb.from("bargain_suggestions").delete().eq("id", id)); }
  },
  surveys: {
    async list() {
      const [s, t] = await Promise.all([sb.from("surveys").select("*").order("created_at", { ascending: false }), sb.from("survey_takers").select("survey_id").eq("user_id", uid)]);
      const taken = new Set(check(t).map(x => x.survey_id));
      return check(s).map(x => ({ ...x, taken: taken.has(x.id) }));
    },
    async get(id) {
      const [s, t, c] = await Promise.all([sb.from("surveys").select("*").eq("id", id).maybeSingle(), sb.from("survey_takers").select("survey_id").eq("user_id", uid).eq("survey_id", id), sb.rpc("survey_counts", { p_survey: id })]);
      const x = check(s); return x ? { ...x, taken: check(t).length > 0, counts: check(c) || { answered: 0, eligible: 0 } } : null;
    },
    async save(row) {
      const f = { title: row.title, intro: row.intro || null, questions: row.questions, closes_at: row.closes_at || null };
      if (row.id) { check(await sb.from("surveys").update(f).eq("id", row.id)); return row.id; }
      return check(await sb.from("surveys").insert({ ...f, created_by: uid }).select("id").single()).id;
    },
    async setStatus(id, status) { check(await sb.from("surveys").update({ status }).eq("id", id)); },
    async remove(id) { check(await sb.from("surveys").delete().eq("id", id)); },
    async submit(id, answers) { check(await sb.rpc("survey_submit", { p_survey: id, p_answers: answers })); },
    async responses(id) { return check(await sb.from("survey_responses").select("answers").eq("survey_id", id)).map(r => r.answers); }
  },
  polls: {
    async list() { return check(await sb.rpc("list_polls")); },
    async create(p) {
      return check(await sb.rpc("create_poll", { p_title: p.title, p_description: p.description, p_options: p.options, p_opens_at: p.opens_at, p_closes_at: p.closes_at }));
    },
    async vote(id, option) { return check(await sb.rpc("cast_vote", { p_poll: id, p_option: option })); },
    async close(id) { check(await sb.rpc("close_poll", { p_id: id })); },
    async remove(id) { check(await sb.rpc("delete_poll", { p_id: id })); },
    async voters(id) { return check(await sb.rpc("poll_voter_list", { p_id: id })); }
  },

  threads: {
    async list() { return check(await sb.from("threads").select("*").order("last_activity_at", { ascending: false })); },
    async create(subject, body, to) {
      const exec = to === "exec";
      const t = check(await sb.from("threads").insert({ subject, member_id: uid, to_user: exec ? null : to || null, to_exec: exec }).select().single());
      check(await sb.from("thread_messages").insert({ thread_id: t.id, body, sender_id: uid }));
      return t.id;
    },
    async get(id) {
      const thread = check(await sb.from("threads").select("*").eq("id", id).maybeSingle());
      const messages = check(await sb.from("thread_messages").select("*").eq("thread_id", id).order("created_at"));
      return { thread, messages };
    },
    async reply(id, body) { check(await sb.from("thread_messages").insert({ thread_id: id, body, sender_id: uid })); },
    async setStatus(id, status) { check(await sb.from("threads").update({ status }).eq("id", id)); }
  },

  posts: {
    async list() { return check(await sb.from("posts").select("*").order("created_at", { ascending: false }).limit(500)); },
    async create(p) { return check(await sb.from("posts").insert({ title: p.title || null, body: p.body, parent_id: p.parent_id || null }).select().single()); },
    async remove(id) { check(await sb.from("posts").delete().eq("id", id)); },
    async pending() { return check(await sb.from("posts").select("*").eq("status", "pending").order("created_at")); },
    async moderate(id, approve, reason) { check(await sb.rpc("moderate_post", { p_id: id, p_approve: approve, p_reason: reason || null })); }
  },

  docs: {
    async list() { return check(await sb.from("documents").select("*").order("category").order("title")); },
    async add({ title, category, file, url }) {
      let file_path = null;
      if (file) {
        const safe = file.name.replace(/[^\w.\-]+/g, "_");
        file_path = `${Date.now()}_${safe}`;
        check(await sb.storage.from("documents").upload(file_path, file, { contentType: file.type || "application/pdf" }));
      }
      check(await sb.from("documents").insert({ title, category: category || "General", file_path, url: url || null }));
    },
    async remove(doc) {
      if (doc.file_path) await sb.storage.from("documents").remove([doc.file_path]);
      check(await sb.from("documents").delete().eq("id", doc.id));
    },
    async open(doc) {
      if (doc.url) return doc.url;
      const d = check(await sb.storage.from("documents").createSignedUrl(doc.file_path, 60 * 10));
      return d.signedUrl;
    }
  },

  board: {
    async list() { return check(await sb.from("board_directory").select("*").order("sort_order").order("name")); },
    async invite(name, email, title) { return check(await sb.rpc("invite_board_member", { p_name: name, p_email: email || null, p_title: title || null })); },
    async inviteEmail(code) { return (check(await sb.from("invite_codes").select("email").eq("code", code).maybeSingle()) || {}).email || ""; },
    async updateMine(f) { check(await sb.rpc("update_my_listing", { p_title: f.title || "", p_phone: f.phone || "", p_email: f.email || "", p_note: f.note || "" })); },
    async save(e) {
      const row = { name: e.name, title: e.title || null, email: e.email || null, phone: e.phone || null, note: e.note || null, sort_order: Number(e.sort_order) || 100 };
      if (e.id) check(await sb.from("board_directory").update(row).eq("id", e.id));
      else check(await sb.from("board_directory").insert(row));
    },
    async remove(id) { check(await sb.from("board_directory").delete().eq("id", id)); }
  },

  admin: {
    async members() { return check(await sb.from("profiles").select("*").order("full_name")); },
    async setPreferredName(id, name) { check(await sb.rpc("admin_set_preferred_name", { p_id: id, p_name: name || null })); },
    async updateMember(id, role, active, title) { check(await sb.rpc("update_member", { p_id: id, p_role: role, p_active: active, p_title: title || null })); },
    async deleteMember(id) { check(await sb.rpc("delete_member", { p_id: id })); },
    async record(id) { return check(await sb.rpc("member_record", { p_id: id })); },
    async linkCase(caseId, memberId) { check(await sb.rpc("ia_link_member", { p_case: caseId, p_member: memberId })); },
    async signOutMember(id) { return check(await sb.rpc("member_signout", { p_id: id })); },
    async sendReset(email) { check(await sb.auth.resetPasswordForEmail(email.trim(), { redirectTo: location.origin + location.pathname })); },
    async invites() { return check(await sb.from("invite_codes").select("*").order("created_at", { ascending: false }).limit(2000)); },
    async createInvites({ count, people, days }) {
      return check(await sb.rpc("create_invites", { p_count: count || 0, p_people: people || [], p_days_valid: days || null }));
    },
    async revokeInvite(code) { check(await sb.rpc("revoke_invite", { p_code: code })); },
    async audit() { return check(await sb.from("audit_log").select("*").order("at", { ascending: false }).limit(300)); }
  },

  guides: {
    async list() { return check(await sb.from("guides").select("id, slug, title, summary, icon, sort_order, updated_at, audience").order("sort_order").order("title")); },
    async get(id) { return check(await sb.from("guides").select("*").eq("id", id).maybeSingle()); },
    async save(g) {
      const row = { title: g.title, summary: g.summary || null, icon: g.icon || null, body: g.body || "", sort_order: Number(g.sort_order) || 100, audience: ["board", "exec"].includes(g.audience) ? g.audience : "all" };
      if (g.id) { check(await sb.from("guides").update(row).eq("id", g.id)); return g.id; }
      return check(await sb.from("guides").insert(row).select("id").single()).id;
    },
    async remove(id) { check(await sb.from("guides").delete().eq("id", id)); }
  },

  seniority: {
    async edit(title, action, rank, entry) { return check(await sb.rpc("seniority_edit", { p_title: title, p_action: action, p_rank: rank ?? null, p_entry: entry || null })); }
  },
  // Search old messages. The database's own rules still decide which messages each person can see.
  async searchMessages(q) {
    const like = "%" + q.replace(/[%_\\]/g, m => "\\" + m) + "%";
    const [a, b] = await Promise.all([sb.from("thread_messages").select("thread_id").ilike("body", like).limit(200),
      sb.from("dm_messages").select("thread_id").ilike("body", like).limit(200)]);
    return { board: [...new Set(check(a).map(x => x.thread_id))], dm: [...new Set(check(b).map(x => x.thread_id))] };
  },
  roster: {
    async list() { return check(await sb.rpc("roster_list")); },
    async invite(id) { return check(await sb.rpc("roster_invite", { p_id: id })); }
  },
  async markHandled(id) { check(await sb.from("threads").update({ awaiting_board: false }).eq("id", id)); },
  // Board → member messages. All writes go through server functions that check who may send and see.
  dm: {
    async recipients() { return check(await sb.rpc("dm_recipients")); },
    async send(subject, body, ids, mode) { return check(await sb.rpc("dm_send", { p_subject: subject, p_body: body, p_ids: ids, p_mode: mode })); },
    async list() { return check(await sb.rpc("dm_list")); },
    async get(id) {
      const [t, m, p] = await Promise.all([sb.from("dm_threads").select("*").eq("id", id).maybeSingle(),
        sb.from("dm_messages").select("*").eq("thread_id", id).order("created_at"), sb.from("dm_members").select("user_id, read_at").eq("thread_id", id)]);
      const thread = check(t); return thread ? { ...thread, messages: check(m), people: check(p) } : null;
    },
    async reply(id, body) { return check(await sb.rpc("dm_reply", { p_thread: id, p_body: body })); },
    async markRead(id) { check(await sb.rpc("dm_mark_read", { p_thread: id })); }
  },
  boardChat: {
    async topics() {
      const [t, r] = await Promise.all([sb.from("board_topics").select("*").order("last_activity_at", { ascending: false }), sb.from("board_reads").select("topic_id, read_at, muted").eq("user_id", uid)]);
      const reads = Object.fromEntries(check(r).map(x => [x.topic_id, x]));
      return check(t).map(x => ({ ...x, read_at: reads[x.id]?.read_at || null, muted: !!reads[x.id]?.muted }));
    },
    async topic(id) {
      const [t, p, r] = await Promise.all([sb.from("board_topics").select("*").eq("id", id).maybeSingle(), sb.from("board_posts").select("*").eq("topic_id", id).order("created_at"), sb.from("board_reads").select("read_at, muted").eq("user_id", uid).eq("topic_id", id).maybeSingle()]);
      const topic = check(t); const posts = check(p); const pv = await this.votes(posts.filter(x => x.poll_options).map(x => x.id));
      return topic ? { ...topic, posts: posts.map(x => x.poll_options ? { ...x, votes: pv.filter(v => v.post_id === x.id) } : x), read_at: check(r)?.read_at || null, muted: !!check(r)?.muted } : null;
    },
    async create(title, body, audience = "board", poll = null) {
      const t = check(await sb.from("board_topics").insert({ title, created_by: uid, audience }).select("id").single());
      return { topic: t.id, post: await this.post(t.id, body, poll) };
    },
    async post(topicId, body, poll) { return check(await sb.from("board_posts").insert({ topic_id: topicId, body, author_id: uid, ...(poll ? { poll_options: poll.options, poll_multi: !!poll.multi, poll_closes_at: poll.closes_at || null } : {}) }).select("id").single()).id; },
    async votes(postIds) { return postIds.length ? check(await sb.from("board_poll_votes").select("post_id, user_id, choice").in("post_id", postIds)) : []; },
    async vote(postId, choices) { check(await sb.rpc("board_poll_vote", { p_post: postId, p_choices: choices })); },
    async closePoll(postId) { check(await sb.rpc("board_poll_close", { p_post: postId })); },
    async removePost(id) { check(await sb.from("board_posts").delete().eq("id", id)); },
    async removeTopic(id) { check(await sb.from("board_topics").delete().eq("id", id)); },
    async markRead(id, muted) { check(await sb.from("board_reads").upsert({ user_id: uid, topic_id: id, read_at: new Date().toISOString(), ...(muted === undefined ? {} : { muted }) })); },
    async setMuted(id, muted) { check(await sb.from("board_reads").upsert({ user_id: uid, topic_id: id, muted })); },
    async unread() { return check(await sb.rpc("board_chat_unread")) || 0; },
    async recent(n = 3) {
      const topics = (await this.topics()).slice(0, n);
      if (!topics.length) return [];
      const posts = check(await sb.from("board_posts").select("topic_id, author_id, body, created_at, poll_options").in("topic_id", topics.map(t => t.id)).order("created_at", { ascending: false }).limit(60));
      return topics.map(t => ({ ...t, last: posts.find(p => p.topic_id === t.id) || null }));
    }
  },

  library: {
    async extra(key) { return check(await sb.from("doc_extras").select("data").eq("key", key).maybeSingle())?.data || null; },
    async toc(source) {
      const out = [];
      for (let from = 0; ; from += 1000) {
        const rows = check(await sb.from("doc_sections").select("id, citation, title, page").eq("source", source).order("id").range(from, from + 999));
        out.push(...rows); if (rows.length < 1000) break;
      }
      return out;
    },
    async section(id) { return check(await sb.from("doc_sections").select("id, citation, title, body, page").eq("id", id).maybeSingle()); },
    async sections(ids) { return check(await sb.from("doc_sections").select("id, source, citation, title, body, page").in("id", ids).order("id")); },
    async searchAll(q, source = "all") { return check(await sb.rpc("search_sections", { p_query: q, p_source: source, p_limit: 25 })); },
    async full(source) { return check(await sb.from("doc_sections").select("id, citation, title, body").eq("source", source).order("id")); },
    async search(source, q) {
      return check(await sb.from("doc_sections").select("id").eq("source", source).textSearch("fts", q, { type: "websearch", config: "english" }).limit(300)).map(r => r.id);
    }
  },

  backup: {
    async status() { return check(await sb.rpc("backup_status")) || { on: false }; },
    async newKey() { return check(await sb.rpc("backup_new_key")); },
    async turnOff() { check(await sb.rpc("backup_turn_off")); }
  },
  ask: {
    async section(citation) {
      const rows = check(await sb.from("doc_sections").select("id, citation, title, body, page").like("citation", citation.replace(/[%_]/g, "") + "%").order("id").limit(40));
      return rows.filter(r => r.citation.replace(/ \(part \d+\/\d+\)$/, "") === citation);
    },
    async search(q) { return check(await sb.rpc("search_sections", { p_query: q, p_source: "all", p_limit: 10 })); },
    async counts() { return check(await sb.rpc("doc_counts")); },
    async load(rows, reset) { return check(await sb.rpc("load_doc_sections", { p_rows: rows, p_reset: reset })); },
    async settings() { const rows = check(await sb.from("app_settings").select("key, value")); return Object.fromEntries(rows.map(r => [r.key, r.value])); },
    async setSetting(key, value) { check(await sb.rpc("set_setting", { p_key: key, p_value: value })); }
  },

  // Events, Resources, Reps & Peer Support: members read; board members and admins edit.
  events: listApi("events", q => q.order("starts_at")),
  reps: {
    ...listApi("reps", q => q.order("on_call", { ascending: false }).order("sort_order").order("name")),
    async photoUrls(paths) {
      paths = [...new Set(paths.filter(Boolean))]; if (!paths.length) return {};
      const r = check(await sb.storage.from("people").createSignedUrls(paths, 3600));
      return Object.fromEntries(r.filter(x => x.signedUrl).map(x => [x.path, x.signedUrl]));
    },
    async uploadPhoto(blob) {
      const path = `reps/${Date.now()}_${Math.random().toString(36).slice(2, 8)}.jpg`;
      check(await sb.storage.from("people").upload(path, blob, { contentType: "image/jpeg" })); return path;
    },
    async removePhoto(path) { if (path) await sb.storage.from("people").remove([path]); }
  },
  inviteRequests: {
    async request(f) { check(await sb.rpc("request_invite", { p_name: f.name, p_badge: f.badge || "", p_email: f.email, p_phone: f.phone || null, p_note: f.note || null })); },
    async list() { return check(await sb.from("invite_requests").select("*").order("created_at", { ascending: false }).limit(200)); },
    async handle(id, approve) { return check(await sb.rpc("handle_invite_request", { p_id: id, p_approve: approve })); }
  },

  // Discipline: IA cases (board members and admins; the server enforces who can edit)
  discipline: {
    async list() { return check(await sb.from("ia_cases").select("*").order("case_date", { ascending: false, nullsFirst: false }).order("created_at", { ascending: false })); },
    async get(id) {
      const [c, notes, files, history, requests] = await Promise.all([
        sb.from("ia_cases").select("*").eq("id", id).maybeSingle(),
        sb.from("ia_notes").select("*").eq("case_id", id).order("created_at"),
        sb.from("ia_files").select("*").eq("case_id", id).order("created_at"),
        sb.from("ia_history").select("*").eq("case_id", id).order("at", { ascending: false }),
        sb.from("ia_rep_requests").select("*").eq("case_id", id).order("asked_at")]);
      return { case: check(c), notes: check(notes), files: check(files), history: check(history), requests: check(requests) };
    },
    async save(id, f) {
      if (!id) return check(await sb.from("ia_cases").insert(f).select("id").single()).id;
      const rows = check(await sb.from("ia_cases").update(f).eq("id", id).select("id"));
      if (!rows.length) throw new Error("Only the assigned Union Rep or an administrator can edit this case.");
      return id;
    },
    async remove(id, files) {
      const rows = check(await sb.from("ia_cases").delete().eq("id", id).select("id"));
      if (!rows.length) throw new Error("Only an administrator can delete a case.");
      if (files?.length) await sb.storage.from("discipline").remove(files.map(f => f.path));
    },
    async addNote(id, body) { check(await sb.from("ia_notes").insert({ case_id: id, body, author_id: uid })); },
    async upload(id, file) {
      const path = `${id}/${Date.now()}_${file.name.replace(/[^\w.\-]+/g, "_")}`;
      check(await sb.storage.from("discipline").upload(path, file, { contentType: file.type || "application/octet-stream" }));
      try { check(await sb.from("ia_files").insert({ case_id: id, name: file.name, path, size: file.size, uploaded_by: uid })); }
      catch (e) { await sb.storage.from("discipline").remove([path]); throw e; }
    },
    async fileUrl(f) { return check(await sb.storage.from("discipline").createSignedUrl(f.path, 300)).signedUrl; },
    // IA rep coverage
    async requestRep(id, users) { return check(await sb.rpc("request_rep", { p_case: id, p_users: users && users.length ? users : null })); },
    async respond(id, accept) { return check(await sb.rpc("respond_rep_request", { p_case: id, p_accept: accept })); },
    async myRequests() {
      return check(await sb.from("ia_rep_requests").select("case_id, asked_at, ia_cases(id, member_name, nature, interview_at, interview_location, rep_id)")
        .eq("user_id", uid).eq("response", "pending").order("asked_at"));
    },
    async myUncovered() {
      return check(await sb.from("ia_cases").select("id, member_name, nature, interview_at, ia_rep_requests(response)")
        .eq("coverage_requested_by", uid).is("rep_id", null).eq("coverage", "requested"));
    },
    async upcoming() {
      return check(await sb.from("ia_cases").select("id, member_name, nature, interview_at, interview_location, rep_id, rep_name, coverage")
        .gte("interview_at", new Date(Date.now() - 6 * 36e5).toISOString()).order("interview_at"));
    },
    async removeFile(f) {
      const rows = check(await sb.from("ia_files").delete().eq("id", f.id).select("id"));
      if (!rows.length) throw new Error("Only the assigned Union Rep or an administrator can remove files.");
      await sb.storage.from("discipline").remove([f.path]);
    }
  },

  // Security monitor (only for accounts listed in security_officers; the server enforces it).
  security: {
    async isOfficer() { try { return !!check(await sb.rpc("is_security_officer")); } catch { return false; } },
    async data(days = 90) { return check(await sb.rpc("sec_data", { p_days: days })); },
    async signOut(userId) { return check(await sb.rpc("sec_signout", { p_user: userId })); },
    async resetLogs(confirm) { return check(await sb.rpc("sec_reset_logs", { p_confirm: confirm })); },
    async log(kind, info = {}) { try { await sb.rpc("log_client", { p_kind: kind, p_info: info }); } catch {} }
  },

  // Emailed voting links
  voteLink: {
    fresh() { const t = Date.now() / 1000 - 1800; return amr().some(a => ["otp", "magiclink"].includes(a.method) && a.timestamp >= t); },
    expiresAt() { const ts = amr().filter(a => ["otp", "magiclink"].includes(a.method)).map(a => a.timestamp); return ts.length ? new Date((Math.max(...ts) + 1800) * 1000) : null; },
    async request(pollId, redirect) {
      const { data } = await sb.auth.getSession();
      const email = data.session?.user?.email;
      if (!email) throw new Error("Please sign in again.");
      check(await sb.auth.signInWithOtp({ email, options: { shouldCreateUser: false, emailRedirectTo: redirect } }));
      api.security.log("vote_link_requested", { poll: pollId });
      return email;
    }
  },

  push: {
    async saveSubscription(sub) {
      const j = sub.toJSON();
      check(await sb.from("push_subscriptions").upsert({ user_id: uid, endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth }, { onConflict: "endpoint" }));
    },
    async removeSubscription(endpoint) { await sb.from("push_subscriptions").delete().eq("endpoint", endpoint); },
    // Ask the server to send a push. The server writes the message text itself.
    async notify(type, id) {
      if (!C.vapidPublicKey) return;
      try { await sb.functions.invoke("notify", { body: { type, id } }); } catch (e) { console.warn("notify failed", e); }
    }
  }
};
