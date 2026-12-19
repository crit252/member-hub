// DEMO backend: fake data kept in this browser only. Used when config.js has no Supabase URL.
const KEY = "union-demo-db-v1";
const now = () => new Date().toISOString();
const hrs = h => new Date(Date.now() + h * 3600e3).toISOString();
const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2));
const code = (n = 12) => { const a = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; let s = ""; for (let i = 0; i < n; i++) { s += a[Math.floor(Math.random() * 32)]; if (i % 4 === 3 && i < n - 1) s += "-"; } return s; };

const USERS = {
  member: "u-member", board: "u-board", admin: "u-admin"
};

function seed() {
  const P = (id, full_name, role, extra = {}) => ({ id, full_name, role, active: true, email: id + "@example.org", phone: "", badge_number: String(1000 + Math.floor(Math.random() * 9000)), title: null, created_at: hrs(-24 * 400), ...extra });
  const profiles = [
    P(USERS.member, "Sam Taylor", "member", { badge_number: "4127" }),
    P(USERS.board, "Jordan Lee", "board", { title: "President" }),
    P(USERS.admin, "Alex Rivera", "admin", { title: "Secretary" }),
    P("u4", "Casey Morgan", "member"), P("u5", "Riley Brooks", "member", { created_at: hrs(-48) }), P("u6", "Drew Patel", "board", { title: "Road Patrol Trustee" }),
    P("u7", "Morgan Hayes", "member"), P("u8", "Taylor Kim", "member")
  ];
  const p1 = uuid(), p2 = uuid(), p3 = uuid(), t1 = uuid(), post1 = uuid(), post2 = uuid();
  return {
    me: USERS.member,
    profiles,
    announcements: [
      { id: uuid(), title: "General membership meeting — January 14", body: "Our next general membership meeting is Tuesday, January 14 at 1800 hrs in the training room. Agenda: contract update, 2027 budget, and open floor.\n\nFood will be provided. Members on shift can join by phone.", pinned: true, author_id: USERS.board, created_at: hrs(-5) },
      { id: uuid(), title: "Contract negotiations update", body: "The bargaining team met with the County on Friday. Discussions focused on wages, shift differential, and health-care cost sharing. We will share more after the next session. Please send questions through Ask the Board.", pinned: false, author_id: USERS.board, created_at: hrs(-50) },
      { id: uuid(), title: "Welcome to the new member app", body: "This app is how the board will share news, hold votes, and hear from you. Turn on notifications under More → Notifications so you never miss a vote.", pinned: false, author_id: USERS.admin, created_at: hrs(-120) }
    ],
    polls: [
      { id: p1, title: "Motion: Approve the 2027 operating budget", description: "The executive board recommends approving the proposed 2027 budget ($48,200) as presented at the December meeting. Full budget is in Documents → Financial.", options: ["Yes", "No", "Abstain"], opens_at: hrs(-20), closes_at: hrs(52), closed_early_at: null, created_at: hrs(-20) },
      { id: p2, title: "Motion: Amend Bylaws Article IV (meeting notice)", description: "Change required notice for special meetings from 14 days to 7 days, with notice delivered through this app and email.", options: ["Yes", "No"], opens_at: hrs(30), closes_at: hrs(100), closed_early_at: null, created_at: hrs(-2) },
      { id: p3, title: "Motion: Donate $500 to the Fallen Officers Memorial fund", description: "", options: ["Yes", "No", "Abstain"], opens_at: hrs(-200), closes_at: hrs(-150), closed_early_at: null, created_at: hrs(-200) }
    ],
    voters: [{ poll_id: p3, user_id: USERS.member, receipt: "7KQ2-MXP9" }, { poll_id: p3, user_id: "u4", receipt: code(8) }, { poll_id: p3, user_id: "u5", receipt: code(8) }, { poll_id: p1, user_id: "u5", receipt: code(8) }],
    tallies: { [p1]: [1, 0, 0], [p2]: [0, 0], [p3]: [41, 6, 3] },
    threads: [{ id: t1, member_id: USERS.member, subject: "Question about overtime equalization", status: "open", created_at: hrs(-30), last_activity_at: hrs(-26), awaiting_board: false }],
    messages: [
      { id: uuid(), thread_id: t1, sender_id: USERS.member, body: "Is overtime supposed to be offered by seniority or by the equalization list? I've been skipped twice this month.", created_at: hrs(-30) },
      { id: uuid(), thread_id: t1, sender_id: USERS.board, body: "Thanks for raising this. Under the contract it's the equalization list. Send me the dates and I'll follow up with the lieutenant this week.", created_at: hrs(-26) }
    ],
    posts: [
      { id: post1, author_id: "u4", parent_id: null, title: "Holiday toy drive", body: "We're collecting toys at the front desk until Dec 20. Thanks to everyone who's dropped something off already!", status: "approved", created_at: hrs(-40) },
      { id: uuid(), author_id: "u5", parent_id: post1, title: null, body: "Dropped off a box this morning. Great cause.", status: "approved", created_at: hrs(-35) },
      { id: post2, author_id: "u7", parent_id: null, title: "Body armor replacement schedule?", body: "Does anyone know when the next vest replacement cycle starts? Mine expires in March.", status: "pending", created_at: hrs(-3) }
    ],
    documents: [
      { id: uuid(), title: "Collective Bargaining Agreement 2024–2027", category: "Contract", url: "#", created_at: hrs(-500) },
      { id: uuid(), title: "Bylaws (amended 2025)", category: "Governance", url: "#", created_at: hrs(-500) },
      { id: uuid(), title: "Proposed 2027 Budget", category: "Financial", url: "#", created_at: hrs(-30) },
      { id: uuid(), title: "November meeting minutes", category: "Minutes", url: "#", created_at: hrs(-300) }
    ],
    board: [
      { id: uuid(), profile_id: USERS.board, name: "Jordan Lee", title: "President", email: "president@example.org", phone: "(555) 010-1000", note: "Days, Main. Text anytime.", sort_order: 1 },
      { id: uuid(), name: "Pat Quinn", title: "Vice President", email: "vp@example.org", phone: "(555) 010-1001", sort_order: 2 },
      { id: uuid(), profile_id: USERS.admin, name: "Alex Rivera", title: "Secretary", email: "secretary@example.org", phone: "", sort_order: 3 },
      { id: uuid(), name: "Sam Ortiz", title: "Treasurer", email: "treasurer@example.org", phone: "(555) 010-1002", sort_order: 4 },
      { id: uuid(), profile_id: "u6", name: "Drew Patel", title: "Dispatch Trustee", email: "", phone: "(555) 010-1003", sort_order: 5 },
      { id: uuid(), name: "Casey Morgan", title: "Road Patrol Trustee", email: "", phone: "(555) 010-1004", sort_order: 6 }
    ],
    invites: [
      { code: code(), full_name: "Jamie Fox", badge_number: "2231", role: "member", created_at: hrs(-10), used_by: null, revoked: false },
      { code: code(), full_name: null, badge_number: null, role: "member", created_at: hrs(-10), used_by: null, revoked: false }
    ],
    audit: [
      { id: 3, at: hrs(-20), actor_id: USERS.admin, action: "poll.created", details: { poll: "Motion: Approve the 2027 operating budget" } },
      { id: 2, at: hrs(-40), actor_id: USERS.admin, action: "post.approved", details: { post: "Holiday toy drive" } },
      { id: 1, at: hrs(-120), actor_id: USERS.admin, action: "announcement.posted", details: { title: "Welcome to the new member app" } }
    ],
    signedIn: false
  };
}

let db = load();
function load() { try { return JSON.parse(localStorage.getItem(KEY)) || seed(); } catch { return seed(); } }
// The same starter guides the real app gets.
const DEMO_GUIDES = [
{
"id": "g1",
"slug": "critical-incident",
"title": "Officer-involved shooting or critical incident",
"summary": "You used deadly force, fired your weapon, or were in a use of force that caused death or serious injury.",
"icon": "🚨",
"body": "!!# Tell command when they arrive\n!! I'm OK.\n!! I want a lawyer.\n!! I want my Union Rep.\n\n> Breathe. You are not alone. The union, a companion deputy and the Peer Support Team are there for you. Call the union as soon as you can.\n\n## Right now, at the scene\n1. Make the scene safe, secure any suspects, and get medical aid to anyone hurt once it's safe to do so. (KCSO Policy 4.5.5 §IV.C)\n2. Give the **Public Safety Statement** only. It's a short, compelled statement for immediate safety: the type of force used, the direction and number of shots, where anyone is hurt, the suspect's description and direction of travel, and where victims and witnesses are. It is not used to judge whether your force was justified. (KCSO 4.5.5 §III.F and §IV.D.3)\n3. Don't explain *why* you used force or give a full account at the scene. Politely say you'll give a full statement after you've spoken with the union and an attorney.\n4. Keep your firearm or electronic control device (Taser) with you until investigators ask for it, then turn it over. You may be issued a replacement. (KCSO 4.5.5 §IV.C.3 and §IV.E.2)\n5. Don't discuss the incident with anyone, including other deputies at the scene. A companion deputy will be assigned to help you with water, the restroom, privacy and calling your family, not to talk through what happened. (KCSO 4.5.5 §IV.D.6)\n\n## Call the union\n- Your supervisor is required to notify the union steward (KCSO 4.5.5 §IV.D.5.g), but don't wait. Call the union yourself.\n- Ask the union about legal counsel **before** you give any statement beyond the Public Safety Statement.\n- You may talk about the details only with your attorney, investigators, Union Representatives, licensed mental health professionals and immediate family as the law allows. (KCSO 3.3.4 §IV.B.6)\n\n## What happens next\n- You'll be placed on **paid critical incident leave**. It is non-disciplinary and you stay on full pay. (KCSO 3.3.4 §II and §III.D)\n- There are two separate investigations: a **criminal** one, often by an outside agency such as Wyoming DPS, and an **administrative** one by Professional Standards. Garrity statements stay with the administrative side and are not shared with criminal investigators. (KCSO 4.5.5 §IV.E and §IV.F)\n- In a criminal interview you have the same constitutional rights as any citizen, including the right to remain silent and to an attorney. (KCSO 4.5.5 §IV.H.2.a) See the **Garrity statement** guide.\n- You'll be allowed to review your body camera and in-car video before any written statement. Ask for it. (KCSO 4.5.5 §IV.H.4)\n- Your incident report is written at a time set by the Sheriff, not necessarily that night. (KCSO 4.5.5 §IV.H.3)\n- While on leave, stay available during business hours for interviews, ask before traveling out of the region, send any media questions to the PIO, and don't post about the incident. (KCSO 3.3.4 §IV.B.6 and §IV.C)\n- Return to full duty comes after the administrative review, the prosecutor's review, your EAP appointments and a readiness check with the Training Unit. (KCSO 4.5.5 Post-Critical Incident Support and KCSO 3.3.4 §IV.F)\n\n## Take care of yourself and your family\n- The Peer Support Team may come to the scene, and you can pick a peer team member to stay with you. Support conversations are confidential under state law (MCL 333.20982), and IA can't interview the team member about them. Talk about how you feel; save the facts for your attorney and the union. (KCSO 2.1.6 §IV.D and §IV.E)\n- EAP (Encompass) is available to you and your immediate family. Using wellness services is not an admission of fault. (KCSO 2.1.6 §II and KCSO 3.3.4 §IV.D)\n- Trouble sleeping, appetite changes, losing interest in things, or feeling on edge are normal reactions. Reach out to peer support or EAP if they don't ease. (KCSO 2.1.6 §III.B)",
"sort_order": 1,
"updated_at": "2026-12-15T12:00:00Z"
},
{
"id": "g2",
"slug": "ia",
"title": "I got notified of an IA",
"summary": "You've been told you're the subject of an internal affairs investigation or asked to come in for an interview.",
"icon": "🛡️",
"body": "> Being investigated doesn't mean you'll be disciplined. Call the union before the interview.\n\n## Do this first\n1. Call the union right away and tell them the date and time of the interview.\n2. Ask what it's about. You have the right to be told the subject and the nature of the complaint before the interview (though not the specific rule). (CBA §2.4 B)\n3. Ask whether it's **administrative** or **criminal**. If it could be criminal, read the **Garrity statement** guide.\n4. Don't talk about it with coworkers or witnesses, and don't contact anyone involved in the investigation unless you're authorized to. (KCSO Policy 1.3.1 §IV.B)\n5. Write down, for your Union Rep only: what happened, dates and times, who was there, and any reports or video.\n\n## Your rights\n- If you reasonably expect the interview could lead to discipline, you can have a FOPLC/Association representative with you. **You have to ask for one.** (CBA §2.4 A)\n- You can have a short private meeting with your rep before the interview. (CBA §2.4 C)\n- Your rep can help bring out favorable facts, clarify things, and point to other witnesses. (CBA §2.4 D)\n- You have the right to a Union Rep at any hearing that could lead to suspension or discharge, including a pre-determination hearing. (CBA §15.11 B and KCSO 1.4.1 §IV.B)\n\n## In the interview\n- Answer honestly and completely. Dishonesty in an internal investigation can get you fired on its own. (KCSO 1.3.1 §IV.B)\n- Answer only the question asked. If you don't remember, say so. Don't guess.\n- You can ask for a short break to talk with your rep.\n\n## What happens after\n- Possible results range from corrective action (coaching or a counseling memo, which are not discipline) to a written verbal reprimand, written reprimand, suspension, demotion or termination. (KCSO 1.4.1 §IV.C)\n- Discipline must be for just cause and given to you in writing. (CBA §15.11 A and D)\n- You may be placed on paid or unpaid administrative leave during the investigation. (KCSO 3.3.4 §IV.G)\n- If you're disciplined, read **Discipline or a grievance** right away. The deadlines are only days.",
"sort_order": 2,
"updated_at": "2026-12-15T12:00:00Z"
},
{
"id": "g3",
"slug": "garrity",
"title": "Garrity statement",
"summary": "You're being ordered to answer questions about something that could also be a crime.",
"icon": "⚖️",
"body": "> Garrity protects what you're **ordered** to say. It doesn't protect lying, and it may not cover a statement you give voluntarily. Call the union before you answer.\n\n## What Garrity means\n- If you're ordered to answer questions or face discipline or firing, those answers can't be used against you in a criminal case. (Garrity v. New Jersey, U.S. Supreme Court, 1967)\n- Our contract makes this a written rule. When the matter could lead to criminal charges and the interview is only about your job, the employer must tell you your answers won't be used against you criminally, and that: (CBA §2.5)\n  - you have the right to counsel or a FOPLC representative during questioning;\n  - having them there won't, by itself, hurt your job;\n  - you must answer fully and truthfully or be subject to discharge.\n\n## Before you answer\n1. Ask: **\"Is this a criminal or an administrative interview?\"** and **\"Am I being ordered to answer?\"**\n2. Ask for your Union Rep or an attorney. (CBA §2.5 A)\n3. In an administrative interview where criminal charges are possible, make sure you get the Garrity advisement before you answer, ideally in writing. Your rep will help with this.\n4. In a **criminal** interview you have the same rights as any citizen: you can decline to answer and ask for an attorney. (KCSO Policy 4.5.5 §IV.H.2.a) Don't waive those rights without talking to an attorney.\n\n## Good to know\n- KCSO keeps Garrity statements with the internal investigators. They aren't shared with criminal investigators unless a court orders it. (KCSO 4.5.5 §IV.F.2 and §IV.F.3)\n- Under Garrity you still have to answer truthfully. Dishonesty can get you fired and can be charged separately. (CBA §2.5 C and KCSO 1.3.1 §IV.B)\n- A report or statement you give **voluntarily**, without being ordered, may not be protected. When criminal exposure is possible, talk to the union before writing or signing anything.\n- The Public Safety Statement after a shooting is compelled and limited to immediate safety. See the **Officer-involved shooting** guide.",
"sort_order": 3,
"updated_at": "2026-12-15T12:00:00Z"
},
{
"id": "g4",
"slug": "discipline",
"title": "Discipline or a grievance",
"summary": "You got a reprimand, suspension or discharge, or you think the contract was violated.",
"icon": "📄",
"body": "> Deadlines are **days**, not weeks. If the union misses one, the grievance is lost. Call the union the same day. Saturdays, Sundays and holidays don't count toward the deadlines. (CBA §5.9 and §5.10)\n\n## Suspended or fired\n1. Call the union immediately.\n2. A grievance over a suspension or discharge starts at Step 2. It must be filed within **7 days** of the written notice, and a meeting is held within 5 days after that. (CBA §5.8)\n3. If you're discharged, you can talk with your Union Rep before you leave the building. (CBA §15.11 C)\n4. You may be offered the chance to give up accrued time off instead of serving an unpaid suspension. Talk to the union before you agree. (CBA §15.11 H)\n\n## Other contract violations: the steps\n1. **Step 1:** talk to your lieutenant or immediate supervisor within **5 days**. You can bring a board member. (CBA §5.2)\n2. **Step 2:** a board member writes up the grievance and gives it to the Sheriff within **7 days** of when it happened. You and your rep both sign it. The Sheriff answers in writing within 5 days of the meeting. (CBA §5.2)\n3. **Step 3:** if that answer isn't satisfactory, the FOPLC can appeal within **15 days**. (CBA §5.2)\n4. **Step 4:** the FOPLC can take it to arbitration within **30 days** of the Step 3 answer. (CBA §5.2)\n\n## What to give the union\n- Every piece of paper you were given, with dates.\n- What happened, who was there, and what you want fixed.\n\n## Good to know\n- Discipline must be for just cause and given to you in writing. The union gets a copy of suspensions and discharges. (CBA §15.11 A and D)\n- Coaching and counseling memos aren't discipline and can't be grieved. A counseling memo expires after 6 months. (CBA §15.11 G and KCSO Policy 1.4.1 §IV.C)\n- If your record is free of discipline for 2 years, older infractions can't be used against you. (CBA §15.11 F)\n- You can see your personnel file. (CBA §15.11 E)\n- If the employer misses a deadline, the grievance moves to the next step automatically. (CBA §5.9)",
"sort_order": 4,
"updated_at": "2026-12-15T12:00:00Z"
},
{
"id": "g5",
"slug": "injury",
"title": "Injured on duty",
"summary": "You were hurt at work, including during a use of force, or exposed to blood or body fluids.",
"icon": "🩹",
"body": "> Report every injury, however small, as soon as you can. A minor injury can turn into a big claim later.\n\n## Right now\n1. Get medical care. For an emergency, go to the nearest emergency room. Otherwise go to Med-1, or to the hospital if you prefer. (KCSO Policy 2.1.5)\n2. Tell your supervisor as soon as practical. (KCSO 2.1.5)\n3. Before the end of your shift, unless you need emergency care, fill out the **OSHA 301** form and help your supervisor with the **FINCOR Supervisor Report**. Sign and date it. (KCSO 2.1.5)\n4. **Exposed to blood or body fluids?** Tell your supervisor right away. A request to test the source person has to be made within **72 hours**, and you'll go to Med-1 for a blood draw. (KCSO 2.1.5, Bloodborne Pathogen Exposure)\n\n## After every doctor visit\n- Give your supervisor or the Road Patrol administrative assistant all the paperwork right away, including any work restrictions or a full-duty release. Go back to Med-1 for follow-up visits. (KCSO 2.1.5)\n\n## Pay and benefits\n- **Workers' comp supplement:** the County tops up your workers' comp to your regular pay for up to **26 weeks**, or **52 weeks** if you were hurt by gunshot or aggravated assault. After that, sick leave and then other accrued time can make up the difference. (CBA §9.11 A)\n- **Health insurance** continues for your whole workers' comp leave if you were hurt in an assault, a crash, an arrest, a riot, a rescue, first aid, a search, a firearms injury or authorized training. Otherwise it continues for 12 months after your County-paid leave runs out. (CBA §9.11 B)\n- Ask the union about Sickness & Accident and Long-Term Disability benefits. (CBA §12.15 and §12.16)\n\n## Call the union if\n- your claim is denied or delayed;\n- you're discouraged from reporting an injury;\n- light duty or returning to work becomes a problem.\n\nA serious or traumatic injury can also be a critical incident. The Peer Support Team and EAP are there for you. (KCSO 2.1.6)",
"sort_order": 5,
"updated_at": "2026-12-15T12:00:00Z"
}
];

// DEMO: invented sample text, standing in for the real documents.
const DEMO_LIB = {
  CBA: [["Art. 1", "Recognition", "The Employer recognizes the Union as the exclusive bargaining representative for all sworn deputies…"], ["§ 2.4", "Representation at interviews", "An employee may request a Union Representative at any investigatory interview…"], ["Art. 12", "Overtime", "Overtime shall be offered by seniority on a rotating basis…"]],
  HR: [["Sec. 3.1", "Leaves of absence", "Employees may request an unpaid leave of absence for up to 90 days…"], ["Sec. 5.2", "Holidays", "The County observes the following paid holidays…"]],
  Bylaws: [["By-Law 1", "Name", "This organization shall be known as the KCSO unit of the FOP Labor Council."], ["By-Law 7", "Elections", "Officers shall be elected by secret ballot every two years…"]],
  Seniority: [
    ["Road Patrol (rows 1-3)", "Road Patrol seniority list", "Road Patrol seniority list\nNote on the list: bidding and vacation seniority will be based upon the union/classification hiring date.\n#: 1 | Name: Sample,Alex J. | Company Date: 01/09/2012 | Union Date: 01/09/2012 | Job Title: County Patrol Officer | Division: Road Patrol | Area: Main | Letter: B\n#: 2 | Name: Example,Pat | Company Date: 03/14/2013 | Union Date: 03/14/2013 | Job Title: County Patrol Officer | Division: Ct. Security\n#: 3 | Name: Demo,Casey R. | Company Date: 06/02/2015 | Union Date: 06/02/2015 | Job Title: County Patrol Officer | Division: Road Patrol | Area: North Sub | Letter: A"],
    ["Sergeant (rows 1-1)", "Sergeant seniority list", "Sergeant seniority list\n# is the order on the list (listed by promotion date).\n#: 1 | Name: Leader, Jordan | Promotion Date: 10/07/2019 | Company Date: 03/11/2002 | Union Date: 3/11/2002 | Job Title: County Police Sergeant | Area: Main | Letter: B"],
    ["Dispatch hire (rows 1-2)", "Dispatch hire-date seniority list", "Dispatch hire-date seniority list\n# is the order on the list (by hire date). List last updated: 4/11/2026.\n#: 1 | Sample, Morgan | hire date: 02/15/1999\n#: 2 | Example, Riley | hire date: 07/19/1999"]
  ],
  KCSO: [["Policy 100", "Law enforcement authority", "Deputies are authorized to enforce the laws of the State of Michigan…"], ["Policy 300", "Use of force", "Deputies shall use only that amount of force that reasonably appears necessary…"]]
};
function demoLibrary(source) {
  const base = { CBA: 1, HR: 100, Bylaws: 200, Seniority: 300, KCSO: 400 }[source] || 0;
  return (DEMO_LIB[source] || []).map(([citation, title, body], i) => ({ id: base + i, source, citation, title, body, page: null }));
}

// A message sent to one board member is private to them (falls back to the whole board if they've left it).
function canSeeThread(t) {
  if (t.member_id === db.me) return true;
  if (!isBoard()) return false;
  if (t.to_exec && !isExec() && db.profiles.some(p => p.active !== false && ["board", "admin"].includes(p.role) && execT(p.title))) return false;
  if (!t.to_user || t.to_user === db.me) return true;
  const r = db.profiles.find(p => p.id === t.to_user);
  return !r || !r.active || !["board", "admin"].includes(r.role);
}
function save() { localStorage.setItem(KEY, JSON.stringify(db)); }
const wait = (v) => new Promise(r => setTimeout(() => r(structuredClone(v)), 120));
const me = () => db.profiles.find(p => p.id === db.me);
const isAdmin = () => me()?.role === "admin";
const isBoard = () => ["board", "admin"].includes(me()?.role);
const execT = t => ["president", "vice president", "secretary", "treasurer", "secretary treasurer"].includes((t || "").replace(/[^A-Za-z]+/g, " ").trim().toLowerCase());
const isExec = () => isBoard() && execT(me()?.title);
const seeCase = c => !c.exec_only || isExec() || c.rep_id === db.me || c.created_by === db.me || (db.iaReq || []).some(r => r.case_id === c.id && r.user_id === db.me);
const need = (ok, msg) => { if (!ok) throw new Error(msg); };
const status = p => (p.closed_early_at || new Date(p.closes_at) <= new Date()) ? "closed" : (new Date(p.opens_at) > new Date() ? "upcoming" : "open");
const log = (action, details) => db.audit.unshift({ id: Date.now(), at: now(), actor_id: db.me, action, details });
let onChangeCb = () => {};

const UA = {
  iphone: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1",
  android: "Mozilla/5.0 (Linux; Android 15; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36",
  samsung: "Mozilla/5.0 (Linux; Android 14; SM-S921U) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/26.0 Chrome/122.0 Mobile Safari/537.36",
  windows: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36 Edg/131.0",
  mac: "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15"
};
const BOARD_GUIDE = "> Only board members and admins can see this guide. Everything below happens inside the app; nothing needs a computer.\n\n## 1. Start on Home\nYour **Board only** section sits under the member news on Home. Check it every time you open the app.\n- **Board chat** shows the newest board topics. Tap one to read and reply, or **+ New topic** to start one.\n- The **number strip** shows what needs a response, open IA cases, your next IA interview and open board votes. Tap any number to jump there.\n- **Needs a response** lists member messages waiting on the board, invite requests, IA interviews that need a Union Rep, bargaining suggestions to review and board votes you haven't voted on.\n\n## 2. Answer member messages\n1. Tap **Member messages** on Home.\n2. Open a message marked **Needs reply**, type your answer and tap **Send**. The member gets a notification.\n\n## 3. Talk with the board\n- **Board chat** is for the board only. Start a topic per subject (meeting agenda, an event, a grievance).\n- Tap **Poll** instead of **Message** for a quick show of hands, such as picking a meeting date.\n\n## 4. Board votes (decisions between meetings)\n1. **Board votes \u2192 + New vote**. Write the question, a short description, the choices (Yes / No / Abstain to start) and a deadline.\n2. Everyone on the board gets a notification and votes in the app. Votes are recorded by name.\n3. The vote closes as soon as one choice has more than half the board, when everyone has voted, or at the deadline.\n4. The **Record** tab keeps every result for the minutes, with a spreadsheet download. **Share with members** posts the result under **More \u2192 Board decisions** (totals only).\n\n## 5. IA cases and Union Rep coverage\n1. **Discipline \u2192 + New IA case**. Enter the member, IA number, date and time of the interview and the nature.\n2. **Union Rep** starts as you. To get someone else to cover, use **Ask board members to cover** and pick specific board members or the whole board. The first one to tap **I can cover** becomes the Union Rep.\n3. After the interview, open the case and add notes, the outcome and any files. Every change is kept in the case history.\n\n## 6. Invite new members\n1. **Invites & Requests \u2192 \ud83d\udcac Send invite link**. Enter their name, then tap **Create & send link**.\n2. Tap **\ud83d\udcac Text the invite**, **\u2709\ufe0f Email the invite** or **Show QR code**. Scanning the code opens **Join the FOPLC** on their phone; they tap **Confirm** and fill in their details. No code to type.\n3. **Invite requests** from coworkers who asked to join show up at the top of the same page. Approve or decline each one.\n\n## 7. Post news and events\n- **Announcements:** Home \u2192 **Announcements \u2192 + New**. Leave **Send a push notification** checked to alert everyone's phone.\n- **Events:** **Events \u2192 + Add an event**, then choose **Entire membership** or **Board only**. Members get a reminder the day before.\n\n## 8. Other board tools\n- **2027 Bargaining Priorities \u2192 Review suggestions:** approve or decline what members send in before it's posted.\n- **Peer Support:** add or update team members and their bios.\n- **What do I do now?:** any board member can edit a guide with **Edit this guide**.\n- **Board directory:** keep your own phone, email and note current in **My profile**.\n\n## Keep it confidential\n- Don't screenshot or forward IA cases, member messages or board chat.\n- If your phone is lost, tell an admin. They can sign you out of every device from **Members & roles**.\n- Questions about the app: message the Vice President.";
const EXEC_GUIDE = "> Only the President, Vice President, Secretary and Treasurer can see this guide. Executive board items show in purple, and the rest of the board doesn't see them.\n\n## Member messages\nMembers can send a message to the **Executive board** instead of the whole board. Those messages appear only for the four officers, in purple.\n\n## Board chat\nWhen you start a topic, pick **Executive board only** for anything the rest of the board doesn't need to know. These topics show in purple.\n\n## IA cases\nCheck **Executive board only** on a case the rest of the board shouldn't see. A trustee still sees it only if they are its Union Rep, created it, or were asked to cover the interview.\n\n## Board votes\nWhen you start a board vote, you can pick **Executive board only** so only the four officers vote and see it.\n\n## Keep it private\nDon't discuss executive board items with the rest of the board, and don't screenshot or forward them.";
const DEMO_LISTS = {
  events: () => { const at = (days, h) => { const d = new Date(); d.setDate(d.getDate() + days); d.setHours(h, 0, 0, 0); return d.toISOString(); };
    return [{ id: "e1", title: "General membership meeting", starts_at: at(9, 18), ends_at: at(9, 20), all_day: false, location: "Training room, Main", details: "Contract update and 2027 budget. Food provided." },
            { id: "e2", title: "Executive board meeting", starts_at: at(3, 17), ends_at: null, all_day: false, location: "Union office", details: "" },
            { id: "e3", title: "Family picnic", starts_at: at(40, 12), ends_at: null, all_day: true, location: "Millennium Park", details: "Bring a dish to pass." }]; },
  reps: () => [
    { id: 1, name: "Pat Quinn", role: "Peer support", title: "Enforcement Deputy", phone: "(555) 010-1001", email: "", area: "Road patrol, days", note: "", on_call: true, sort_order: 1 },
    { id: 2, name: "Morgan Hayes", role: "Peer support", title: "Corrections Deputy", phone: "(555) 010-1005", email: "", area: "B Letter | Corrections", note: "", on_call: false, sort_order: 2,
      bio: "DEMO: Ten years in corrections and five on the peer support team. Married with two kids.", interests: "Fishing, camping and Lions football." },
    { id: 3, name: "Drew Patel", role: "Peer support", title: "Dispatcher", phone: "(555) 010-1003", email: "", area: "Courts", note: "", on_call: false, sort_order: 3 }]
};
function demoList(key, sort) {
  const rows = () => (db[key] ||= DEMO_LISTS[key]());
  return {
    async list() { return wait([...rows()].sort(sort)); },
    async save(row) { need(isBoard(), "Only board members can change this."); const r = rows(); if (row.id) Object.assign(r.find(x => x.id === row.id), row); else r.push({ ...row, id: uuid() }); save(); },
    async remove(id) { need(isBoard(), "Only board members can delete this."); db[key] = rows().filter(x => x.id !== id); save(); }
  };
}
function demoCases() {
  const d = n => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
  return [
    { id: "ia-1", member_name: "Casey Morgan", member_id: "u4", case_date: d(12), ia_number: "IA-26-031", ia_administrator: "Lt. Example", rep_id: USERS.board, rep_name: "Jordan Lee", nature: "Late to shift (3 occurrences)", disposition: "", punishment: "", narrative: "DEMO: Member was notified of an IA investigation for tardiness. Rep attended the interview and confirmed the member's childcare issue was documented with the sergeant beforehand.", status: "open", grievance_filed: false, grievance_number: "", grievance_outcome: "", created_at: d(12), updated_at: d(12) },
    { id: "ia-2", member_name: "Riley Brooks", member_id: "u5", case_date: d(90), ia_number: "IA-26-008", ia_administrator: "Sgt. Sample", rep_id: "u6", rep_name: "Drew Patel", nature: "Vehicle damage", disposition: "Responsible", punishment: "Written reprimand", narrative: "DEMO: Minor damage to a patrol vehicle while backing. Reprimand issued; grievance filed arguing the camera was inoperable.", status: "closed", grievance_filed: true, grievance_number: "G-26-02", grievance_outcome: "Reduced to documented counseling.", created_at: d(90), updated_at: d(40) }
  ];
}
function fakeSecurity() {
  const m = n => new Date(Date.now() - n * 60e3).toISOString();
  const S = [ // [user, ua, ip, minutes since sign-in, minutes since last activity, method]
    [USERS.admin, UA.windows, "198.51.100.20", 300, 2, "password"],
    [USERS.board, UA.iphone, "203.0.113.44", 2000, 8, "password"],
    [USERS.member, UA.iphone, "203.0.113.17", 4000, 45, "password"],
    ["u4", UA.android, "198.51.100.77", 9000, 600, "password"],
    ["u4", UA.samsung, "192.0.2.150", 90, 12, "password"],
    ["u5", UA.iphone, "198.51.100.20", 20000, 1500, "otp"],
    ["u7", UA.mac, "203.0.113.90", 30000, 4000, "password"]
  ].filter(s => !(db.secSignedOut || {})[s[0]]);
  const ev = [];
  S.forEach(([u, ua, ip, start, last, method], i) => {
    ev.push({ at: m(start), user_id: u, kind: "sign_in", ip, ua, detail: { method } });
    for (let t = start - 60; t > last; t -= 420) ev.push({ at: m(t), user_id: u, kind: "app_open", ip, ua, detail: { standalone: i % 2 === 0 } });
    ev.push({ at: m(last), user_id: u, kind: "app_open", ip, ua, detail: { standalone: i % 2 === 0 } });
  });
  [["u4", "203.0.113.5", 9500], ["u4", "203.0.113.6", 6000], ["u4", "203.0.113.7", 3000], ["u4", "203.0.113.8", 1200], ["u4", "203.0.113.9", 700], ["u4", "203.0.113.10", 400]]
    .forEach(([u, ip, t]) => ev.push({ at: m(t), user_id: u, kind: "app_open", ip, ua: UA.android, detail: {} }));
  ev.push({ at: m(95), user_id: "u4", kind: "password_changed", ip: null, ua: null, detail: {} });
  ev.push({ at: m(3000), user_id: USERS.member, kind: "vote_link_requested", ip: "203.0.113.17", ua: UA.iphone, detail: {} });
  ev.push({ at: m(26000), user_id: "u8", kind: "sign_out", ip: "203.0.113.120", ua: UA.android, detail: {} });
  Object.entries(db.secSignedOut || {}).forEach(([u, at]) => ev.push({ at, user_id: u, kind: "signed_out_by_officer", ip: null, ua: null, detail: { sessions: 1 } }));
  return {
    now: now(),
    members: db.profiles.map(p => ({ id: p.id, name: p.full_name, role: p.role, active: p.active, email: p.email, badge: p.badge_number, joined: p.created_at,
      last_sign_in: S.filter(s => s[0] === p.id).map(s => m(s[3])).sort().pop() || null })),
    sessions: S.map(([u, ua, ip, start, last, method], i) => ({ id: "s" + i, user_id: u, started: m(start), last_active: m(Math.max(last, 30)), ip, ua, method })),
    events: ev.sort((a, b) => b.at.localeCompare(a.at))
  };
}

export const api = {
  mode: "demo",
  demoRole() { return me()?.role; },
  demoSwitch(role) { db.me = USERS[role]; save(); },
  demoReset() { localStorage.removeItem(KEY); db = seed(); },

  async init(onChange) { onChangeCb = onChange; return db.signedIn ? { user: { id: db.me } } : null; },
  async signIn() { db.signedIn = true; save(); onChangeCb("SIGNED_IN", {}); },
  async signOut() { db.signedIn = false; save(); onChangeCb("SIGNED_OUT", null); },
  async checkInvite(c) {
    const i = db.invites.find(x => x.code === c.trim().toUpperCase() && !x.used_by && !x.revoked);
    return i ? { valid: true, full_name: i.full_name, badge_number: i.badge_number } : { valid: c.trim().toUpperCase() === "DEMO-DEMO-DEMO" ? true : false };
  },
  // DEMO: 01/09/2012 "matches the list"; any other date "differs".
  async checkSeniority(code, name, date) { return date === "2012-01-09" ? "matched" : "differs"; },
  async mySeniority(date, keep) {
    const st = date === "2012-01-09" ? "matched" : "differs";
    if (keep) { const me = db.profiles.find(p => p.id === db.me); Object.assign(me, { seniority_date: date, seniority_check: st, seniority_list_date: st === "matched" ? date : "2012-01-09", seniority_list_name: "Road Patrol" }); save(); }
    return st;
  },
  async signUp(f) { db.signedIn = true; if (f?.birth_date) { const m = db.profiles.find(p => p.id === USERS.member); if (m) m.birth_date = f.birth_date; } db.me = USERS.member; save(); onChangeCb("SIGNED_IN", {}); return { needsConfirm: false }; },
  async resetPassword() { await wait(); },
  async updatePassword() { await wait(); },

  async me() { return wait(me()); },
  async setBirthDate(d) { const a = new Date(d), cut = new Date(); cut.setFullYear(cut.getFullYear() - 16); if (!d || a > cut || a < new Date("1920-01-01")) throw new Error("Please enter a valid date of birth."); me().birth_date = d; save(); },
  bvotes: {
    _voters(aud) { const ex = t => ["president", "vice president", "secretary", "treasurer"].includes(String(t || "").toLowerCase()); const b = db.profiles.filter(p => p.active && (p.role === "board" || p.role === "admin")); const anyEx = b.some(p => ex(p.title)); return b.filter(p => aud !== "exec" || !anyEx || ex(p.title)).map(p => p.id); },
    _all() { return db.bvotes ||= []; },
    _settle(v, force) {
      if (v.status !== "open") return false;
      const voters = this._voters(v.audience), n = voters.length, bal = v.ballots.filter(b => voters.includes(b.user_id));
      const cnt = v.options.map((_, i) => bal.filter(b => b.choice === i).length), abst = i => v.options[i].toLowerCase() === "abstain";
      const maj = cnt.findIndex((c, i) => c * 2 > n && !abst(i));
      let res, reason;
      if (maj >= 0) { res = v.options[maj]; reason = "majority"; }
      else if (bal.length >= n || new Date() >= new Date(v.closes_at) || force) {
        reason = bal.length >= n ? "everyone voted" : force ? "closed early" : "deadline";
        const real = cnt.map((c, i) => abst(i) ? -1 : c), top = Math.max(...real), tops = real.filter(c => c === top).length;
        res = top <= 0 ? "No decision (no votes)" : tops > 1 ? "No decision (tie)" : v.options[real.indexOf(top)];
      } else return false;
      Object.assign(v, { status: "closed", closed_at: now(), close_reason: reason, result: res, eligible: n }); return true;
    },
    async list() { if (!isBoard()) return []; const l = this._all(); l.forEach(v => this._settle(v)); save(); return wait(l.filter(v => v.audience === "board" || this._voters("exec").includes(db.me)).slice().sort((a, b) => (b.status === "open") - (a.status === "open") || b.created_at.localeCompare(a.created_at)).map(v => ({ ...v, ballots: undefined }))); },
    async get(id) { const v = this._all().find(x => x.id === id); if (!v || (v.audience === "exec" && !this._voters("exec").includes(db.me))) return null; return wait(JSON.parse(JSON.stringify(v))); },
    async myBallots() { return wait(this._all().flatMap(v => v.ballots.filter(b => b.user_id === db.me).map(b => ({ vote_id: v.id, choice: b.choice })))); },
    async create(f) { if (!isBoard()) throw new Error("Only board members can start a board vote."); const opts = f.options.map(o => o.trim()).filter(Boolean); if (opts.length < 2) throw new Error("Give 2 to 6 choices."); const v = { id: uuid(), title: f.title.trim(), description: f.description || "", options: opts, audience: f.audience, created_by: db.me, created_at: now(), closes_at: f.closes_at, status: "open", ballots: [] }; this._all().unshift(v); save(); return wait(v.id); },
    async cast(id, choice) { const v = this._all().find(x => x.id === id); if (!v || v.status !== "open") throw new Error("This vote is closed."); v.ballots = v.ballots.filter(b => b.user_id !== db.me); v.ballots.push({ user_id: db.me, choice, cast_at: now() }); const c = this._settle(v); save(); return wait(c); },
    async close(id) { const v = this._all().find(x => x.id === id); const c = this._settle(v, true); save(); return wait(c); },
    async share(id, on) { const v = this._all().find(x => x.id === id); v.shared_at = on ? now() : null; save(); await wait(); },
    async decisions() { return wait(this._all().filter(v => v.status === "closed" && v.shared_at).map(v => ({ ...v, counts: v.options.map((_, i) => v.ballots.filter(b => b.choice === i).length), ballots: undefined }))); },
  },
  async alertStatus() {
    if (me().role !== "admin") return [];
    return wait(db.profiles.filter(p => p.active).map((p, i) => ({ id: p.id, name: p.preferred_name ? p.preferred_name + " " + p.full_name.split(" ").slice(-1)[0] : p.full_name, phone: p.phone || "616-555-01" + String(10 + i), role: p.role, title: p.title,
      notifications: i % 3 === 0, installed: i % 2 === 0, last_open: i % 4 === 3 ? null : new Date(Date.now() - i * 9 * 864e5).toISOString() })).sort((a, b) => a.name.localeCompare(b.name)));
  },
  async birthdaysToday() { const t = new Date(), md = `${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`; return wait(isBoard() ? db.profiles.filter(p => p.active && p.birth_date && p.birth_date.slice(5) === md).map(p => ({ id: p.id, name: p.preferred_name ? p.preferred_name + " " + p.full_name.split(" ").slice(-1)[0] : p.full_name })) : []); },
  async birthDateOf(id) { return wait(db.profiles.find(p => p.id === id)?.birth_date || null); },
  async updateMe(f) { Object.assign(me(), { full_name: f.full_name, preferred_name: f.preferred_name || null, phone: f.phone }); save(); },
  async directoryNames() { return wait(db.profiles.filter(p => p.active).map(({ id, full_name, role, title, preferred_name, avatar_path }) => ({ id, full_name, role, title, preferred_name, avatar_path }))); },

  announcements: {
    async list() { return wait([...db.announcements].sort((a, b) => (b.pinned - a.pinned) || b.created_at.localeCompare(a.created_at))); },
    async create(a) { need(isBoard(), "Only board members can post announcements."); const x = { id: uuid(), ...a, author_id: db.me, created_at: now() }; db.announcements.push(x); log("announcement.posted", { title: a.title }); save(); return x; },
    async remove(id) { need(isBoard(), "Not allowed"); db.announcements = db.announcements.filter(a => a.id !== id); save(); },
    async setPinned(id, pinned) { db.announcements.find(a => a.id === id).pinned = pinned; save(); }
  },

  bargain: {
    _d() { db.bargain ||= []; db.bargainAgrees ||= []; return db; },
    _n(id) { return db.bargainAgrees.filter(a => a.s === id).length; },
    async list() { this._d(); return wait(db.bargain.filter(x => x.status === "approved").map(x => ({ id: x.id, topic: x.topic, body: x.body, created_at: x.created_at, agrees: this._n(x.id), i_agree: db.bargainAgrees.some(a => a.s === x.id && a.u === db.me), mine: x.author_id === db.me }))); },
    async mine() { this._d(); return wait(db.bargain.filter(x => x.author_id === db.me && !x.author_hidden)); },
    async stats() { this._d(); const ok = db.bargain.filter(x => x.status === "approved"); const ids = new Set(ok.map(x => x.id));
      const ppl = new Set([...db.bargain.map(x => x.author_id), ...db.bargainAgrees.map(a => a.u)]);
      return { posted: ok.length, sent: db.bargain.length, agrees: db.bargainAgrees.filter(a => ids.has(a.s)).length, participants: ppl.size, members: db.profiles.filter(p => p.active !== false).length }; },
    async clearMine(id) { this._d(); let n = 0; db.bargain.forEach(x => { if (x.author_id === db.me && x.status !== "pending" && !x.author_hidden && (!id || x.id === id)) { x.author_hidden = true; n++; } }); save(); return n; },
    async withdraw(id) { this._d(); db.bargain = db.bargain.filter(x => !(x.id === id && x.author_id === db.me && x.status === "pending")); save(); },
    async submit(body) { this._d(); need(body.trim().length >= 5, "Please write a little more."); db.bargain.unshift({ id: uuid(), body: body.trim(), status: "pending", author_id: db.me, created_at: now() }); save(); },
    async agree(id, on) { this._d(); db.bargainAgrees = db.bargainAgrees.filter(a => !(a.s === id && a.u === db.me)); if (on) db.bargainAgrees.push({ s: id, u: db.me }); save(); return this._n(id); },
    async all() { this._d(); need(isBoard(), "Board members only."); return wait(db.bargain.map(x => ({ ...x, agrees: this._n(x.id) }))); },
    async pendingCount() { this._d(); return db.bargain.filter(x => x.status === "pending").length; },
    async review(id, f) { this._d(); need(isBoard(), "Board members only."); const x = db.bargain.find(y => y.id === id); if (f.status && f.status !== x.status) { x.reviewed_by = db.me; x.reviewed_at = now(); } Object.assign(x, f); save(); },
    async remove(id) { this._d(); db.bargain = db.bargain.filter(x => x.id !== id); db.bargainAgrees = db.bargainAgrees.filter(a => a.s !== id); save(); }
  },
  surveys: {
    _d() { db.surveys ||= []; db.surveyTakers ||= []; db.surveyAnswers ||= []; return db; },
    _open(s) { return s.status === "open" && (!s.closes_at || s.closes_at > now()); },
    async list() { this._d(); return wait(db.surveys.filter(s => isBoard() || s.status !== "draft").map(s => ({ ...s, taken: db.surveyTakers.some(t => t.survey_id === s.id && t.user_id === db.me) })).sort((a, b) => b.created_at.localeCompare(a.created_at))); },
    async get(id) { this._d(); const s = db.surveys.find(x => x.id === id && (isBoard() || x.status !== "draft"));
      return wait(s ? { ...s, taken: db.surveyTakers.some(t => t.survey_id === id && t.user_id === db.me), counts: { answered: db.surveyTakers.filter(t => t.survey_id === id).length, eligible: db.profiles.filter(p => p.active !== false).length } } : null); },
    async save(row) { this._d(); need(isBoard(), "Board members only.");
      if (row.id) { const s = db.surveys.find(x => x.id === row.id); need(s.status === "draft" || JSON.stringify(s.questions) === JSON.stringify(row.questions), "Questions can't be changed after the survey opens."); Object.assign(s, { title: row.title, intro: row.intro || null, questions: row.questions, closes_at: row.closes_at || null }); save(); return s.id; }
      const id = uuid(); db.surveys.push({ id, title: row.title, intro: row.intro || null, questions: row.questions, closes_at: row.closes_at || null, status: "draft", created_by: db.me, created_at: now() }); save(); return id; },
    async setStatus(id, status) { this._d(); need(isBoard(), "Board members only."); const s = db.surveys.find(x => x.id === id);
      need(status !== "open" || s.questions.length, "Add at least one question before opening."); s.status = status; s[status === "open" ? "opened_at" : "closed_at"] = now(); save(); },
    async remove(id) { this._d(); need(isBoard(), "Board members only."); db.surveys = db.surveys.filter(x => x.id !== id); db.surveyAnswers = db.surveyAnswers.filter(x => x.survey_id !== id); db.surveyTakers = db.surveyTakers.filter(x => x.survey_id !== id); save(); },
    async submit(id, answers) { this._d(); const s = db.surveys.find(x => x.id === id); need(s && this._open(s), "This survey isn't open.");
      need(!db.surveyTakers.some(t => t.survey_id === id && t.user_id === db.me), "You already answered this survey.");
      s.questions.forEach(q => { const a = answers[q.id]; need(!q.required || (a != null && a !== "" && !(Array.isArray(a) && !a.length)), "Please answer: " + q.text); });
      db.surveyTakers.push({ survey_id: id, user_id: db.me }); db.surveyAnswers.push({ survey_id: id, answers }); save(); },
    async responses(id) { this._d(); need(isBoard(), "Board members only."); return wait(db.surveyAnswers.filter(x => x.survey_id === id).map(x => x.answers)); }
  },
  polls: {
    async list() {
      const eligible = db.profiles.filter(p => p.active).length;
      return wait(db.polls.map(p => {
        const st = status(p);
        return { ...p, status: st, turnout: (db.tallies[p.id] || []).reduce((a, b) => a + b, 0), eligible: Math.max(eligible, 62),
          my_receipt: db.voters.find(v => v.poll_id === p.id && v.user_id === db.me)?.receipt || null,
          results: st === "closed" ? db.tallies[p.id] : null };
      }).sort((a, b) => ({ open: 0, upcoming: 1, closed: 2 }[a.status] - { open: 0, upcoming: 1, closed: 2 }[b.status]) || b.closes_at.localeCompare(a.closes_at)));
    },
    async create(p) {
      need(isAdmin(), "Only an administrator can create a vote.");
      need(new Date(p.closes_at) > new Date(p.opens_at || now()), "Closing time must be after opening time.");
      const id = uuid(); db.polls.push({ id, ...p, opens_at: p.opens_at || now(), closed_early_at: null, created_at: now() });
      db.tallies[id] = p.options.map(() => 0); log("poll.created", { poll: p.title }); save(); return id;
    },
    async vote(id, opt) {
      const p = db.polls.find(x => x.id === id);
      need(status(p) === "open", "Voting is not open.");
      need(!(db.settings?.vote_email_link ?? true) || api.voteLink.fresh(), "For security, open the voting link we email you, then vote within 30 minutes.");
      need(!db.voters.some(v => v.poll_id === id && v.user_id === db.me), "You have already voted on this.");
      const receipt = code(8);
      db.voters.push({ poll_id: id, user_id: db.me, receipt }); db.tallies[id][opt]++; save();
      return wait({ receipt });
    },
    async close(id) { need(isAdmin(), "Not allowed"); db.polls.find(p => p.id === id).closed_early_at = now(); log("poll.closed_early", {}); save(); },
    async remove(id) { need(isAdmin(), "Only an administrator can delete a vote."); db.voters = db.voters.filter(v => v.poll_id !== id); db.polls = db.polls.filter(p => p.id !== id); save(); },
    async voters(id) { return wait(db.voters.filter(v => v.poll_id === id).map(v => db.profiles.find(p => p.id === v.user_id) || { full_name: "Member" }).map(p => ({ full_name: p.full_name, badge_number: p.badge_number }))); }
  },

  threads: {
    async list() { return wait(db.threads.filter(canSeeThread).sort((a, b) => b.last_activity_at.localeCompare(a.last_activity_at))); },
    async create(subject, body, to) {
      const id = uuid(); db.threads.push({ id, member_id: db.me, to_user: to === "exec" ? null : to || null, to_exec: to === "exec", subject, status: "open", created_at: now(), last_activity_at: now(), awaiting_board: true });
      db.messages.push({ id: uuid(), thread_id: id, sender_id: db.me, body, created_at: now() }); save(); return id;
    },
    async get(id) { const thread = db.threads.find(t => t.id === id && canSeeThread(t)); return wait({ thread, messages: thread ? db.messages.filter(m => m.thread_id === id) : [] }); },
    async reply(id, body) { const t = db.threads.find(x => x.id === id); db.messages.push({ id: uuid(), thread_id: id, sender_id: db.me, body, created_at: now() }); t.last_activity_at = now(); t.awaiting_board = t.member_id === db.me; save(); },
    async setStatus(id, s) { db.threads.find(t => t.id === id).status = s; save(); }
  },

  guides: {
    async list() { db.guides ||= structuredClone(DEMO_GUIDES); if (!db.guides.some(g => g.slug === "board-quick-start")) db.guides.push({ id: uuid(), slug: "board-quick-start", title: "Board quick start", summary: "How to use the board tools in this app.", icon: "🧭", body: BOARD_GUIDE, sort_order: 1, audience: "board", updated_at: now() }); if (!db.guides.some(g => g.slug === "exec-board-guide")) db.guides.push({ id: uuid(), slug: "exec-board-guide", title: "Executive board only", summary: "Private tools for the four officers.", icon: "🔐", body: EXEC_GUIDE, sort_order: 1, audience: "exec", updated_at: now() }); return wait([...db.guides].filter(g => g.audience === "exec" ? isExec() : g.audience !== "board" || isBoard()).sort((a, b) => a.sort_order - b.sort_order || a.title.localeCompare(b.title))); },
    async get(id) { db.guides ||= structuredClone(DEMO_GUIDES); return wait(db.guides.find(g => g.id === id)); },
    async save(g) {
      need(isBoard(), "Only board members can edit guides."); db.guides ||= structuredClone(DEMO_GUIDES);
      const row = { title: g.title, summary: g.summary || null, icon: g.icon || null, body: g.body || "", sort_order: Number(g.sort_order) || 100, audience: ["board", "exec"].includes(g.audience) ? g.audience : "all", updated_at: now() };
      if (g.id) Object.assign(db.guides.find(x => x.id === g.id), row); else db.guides.push({ id: g.id = uuid(), slug: null, ...row });
      save(); return g.id;
    },
    async remove(id) { need(isAdmin(), "Only an administrator can delete a guide."); db.guides = db.guides.filter(g => g.id !== id); save(); }
  },

  // DEMO: edits the sample list text the same way the database does (renumbered, header kept).
  seniority: {
    async edit(title, action, rank, e) {
      need(isBoard(), "Only board members can edit the seniority lists.");
      const secs = DEMO_LIB.Seniority.filter(s => s[1] === title); if (!secs.length) throw new Error("That seniority list was not found.");
      const lines = secs[0][2].split("\n"), head = lines.filter(l => !l.startsWith("#: ")).slice(0, 2);
      let rows = secs.flatMap(s => s[2].split("\n").filter(l => l.startsWith("#: ")).map(l => l.replace(/^#: \d+ \| /, "")));
      const d = v => v ? v.slice(5, 7) + "/" + v.slice(8, 10) + "/" + v.slice(0, 4) : "";
      if (action === "remove") rows.splice(rank - 1, 1);
      else {
        if (!/,/.test(e.name || "")) throw new Error("Enter the name as Last, First (for example: Smith, Robert).");
        const kind = /^Road/.test(title) ? "road" : /^Sergeant/.test(title) ? "sgt" : /^Dispatch hire/.test(title) ? "hire" : "class";
        const f = (k, v) => v ? `${k}: ${v}` : null;
        const line = kind === "road" ? [f("Name", e.name), f("Company Date", d(e.company_date)), f("Union Date", d(e.union_date)), f("Job Title", e.job_title), f("Division", e.division), f("Area", e.area), f("Letter", e.letter)].filter(Boolean).join(" | ")
          : kind === "sgt" ? [f("Name", e.name), f("Promotion Date", d(e.promotion_date)), f("Company Date", d(e.company_date)), f("Union Date", d(e.union_date)), f("Job Title", e.job_title), f("Area", e.area), f("Letter", e.letter)].filter(Boolean).join(" | ")
          : kind === "hire" ? `${e.name} | hire date: ${d(e.hire_date)}` : `${e.name} | seniority date: ${d(e.seniority_date)}`;
        const pos = Math.min(Math.max(rank || rows.length + 1, 1), rows.length + 1); rows.splice(pos - 1, 0, line);
      }
      const body = [...head, ...rows.map((r, i) => `#: ${i + 1} | ${r}`)].join("\n");
      const at = DEMO_LIB.Seniority.findIndex(s => s[1] === title);
      DEMO_LIB.Seniority = DEMO_LIB.Seniority.filter(s => s[1] !== title); DEMO_LIB.Seniority.splice(at, 0, [secs[0][0], title, body]);
      log(action === "remove" ? "seniority.removed" : "seniority.added", { list: title }); return wait(rows.length);
    }
  },
  async searchMessages(q) {
    q = q.toLowerCase(); const d = api.dm._d();
    return wait({ board: [...new Set((db.messages || []).filter(m => (m.body || "").toLowerCase().includes(q)).map(m => m.thread_id))],
      dm: [...new Set(d.messages.filter(m => m.body.toLowerCase().includes(q) && d.members.some(x => x.thread_id === m.thread_id && x.user_id === db.me)).map(m => m.thread_id))] });
  },
  roster: {
    _d() { db.roster ||= [
      { id: 1, full_name: "Sam Taylor", email: "sam@example.com", phone: null, unit: null, invite_code: null, invited_at: null },
      { id: 2, full_name: "Morgan Hayes", email: "morgan.hayes@example.com", phone: "(616) 555-0141", unit: "Dispatch", invite_code: null, invited_at: null },
      { id: 3, full_name: "Riley Brooks", email: "riley.b@example.com", phone: null, unit: null, invite_code: null, invited_at: null },
      { id: 4, full_name: "Jesse Kline", email: "jkline@example.com", phone: null, unit: "Dispatch", invite_code: "DEMO-ROST-0004", invited_at: hrs(-30) }]; return db.roster; },
    async list() {
      need(isAdmin(), "Administrators only.");
      return wait(this._d().map(r => { const p = db.profiles.find(x => x.email === r.email || x.full_name === r.full_name); return { ...r, joined_id: p?.id || null, joined_at: p?.created_at || null }; }));
    },
    async invite(id) { const r = this._d().find(x => x.id === id); r.invite_code ||= "DEMO-" + String(1000 + id); r.invited_at = now(); save(); return wait(r.invite_code); }
  },
  async markHandled(id) { const t = (db.threads || []).find(x => x.id === id); if (t) { t.awaiting_board = false; save(); } },
  dm: {
    _d() {
      if (!db.dm) {
        const t = "dm-1";
        db.dm = { threads: [{ id: t, subject: "Your grievance paperwork", sender_id: USERS.board, mode: "private", batch_id: "b-1", created_at: hrs(-5), last_activity_at: hrs(-5), last_message_by: USERS.board, message_count: 1 }],
          members: [{ thread_id: t, user_id: USERS.board, read_at: hrs(-5) }, { thread_id: t, user_id: USERS.member, read_at: null }],
          messages: [{ id: uuid(), thread_id: t, author_id: USERS.board, body: "Hi, I have your grievance form ready. Can you stop by the union office this week to sign it?", created_at: hrs(-5) }] };
      }
      return db.dm;
    },
    async recipients() {
      need(isBoard(), "Board members only.");
      const units = ["Road Patrol", "Dispatch", "Sergeant"];
      return wait(db.profiles.filter(p => p.active !== false && p.id !== db.me).map((p, i) => ({ id: p.id, name: p.preferred_name ? p.preferred_name + " " + p.full_name.split(" ").pop() : p.full_name, full_name: p.full_name, unit: units[i % 3] })));
    },
    async send(subject, body, ids, mode) {
      need(isBoard(), "Board members only."); need(subject.trim() && body.trim(), "Add a subject and a message."); need(ids.length, "Pick at least one member.");
      const d = this._d(), batch = uuid(), t0 = now(); if (ids.length === 1) mode = "private";
      const make = people => { const id = uuid();
        d.threads.push({ id, subject, sender_id: db.me, mode, batch_id: batch, created_at: t0, last_activity_at: t0, last_message_by: db.me, message_count: 1 });
        d.members.push({ thread_id: id, user_id: db.me, read_at: t0 }, ...people.map(u => ({ thread_id: id, user_id: u, read_at: null })));
        d.messages.push({ id: uuid(), thread_id: id, author_id: db.me, body, created_at: t0 }); };
      if (mode === "group") make(ids); else ids.forEach(u => make([u]));
      save(); return wait(batch);
    },
    async list() {
      const d = this._d();
      return wait(d.members.filter(m => m.user_id === db.me).map(m => { const t = d.threads.find(x => x.id === m.thread_id);
        return { ...t, unread: t.last_message_by !== db.me && (!m.read_at || t.last_activity_at > m.read_at), people: d.members.filter(x => x.thread_id === t.id && x.user_id !== db.me).map(x => x.user_id) }; })
        .sort((a, b) => b.last_activity_at.localeCompare(a.last_activity_at)));
    },
    async get(id) {
      const d = this._d(); if (!d.members.some(m => m.thread_id === id && m.user_id === db.me)) return wait(null);
      const t = d.threads.find(x => x.id === id);
      return wait({ ...t, messages: d.messages.filter(m => m.thread_id === id).sort((a, b) => a.created_at.localeCompare(b.created_at)), people: d.members.filter(m => m.thread_id === id) });
    },
    async reply(id, body) {
      const d = this._d(); need(d.members.some(m => m.thread_id === id && m.user_id === db.me), "Conversation not found."); need(body.trim(), "Write a message.");
      const mid = uuid(), t = d.threads.find(x => x.id === id);
      d.messages.push({ id: mid, thread_id: id, author_id: db.me, body, created_at: now() });
      Object.assign(t, { last_activity_at: now(), last_message_by: db.me, message_count: t.message_count + 1 });
      d.members.find(m => m.thread_id === id && m.user_id === db.me).read_at = now(); save(); return wait(mid);
    },
    async markRead(id) { const m = this._d().members.find(x => x.thread_id === id && x.user_id === db.me); if (m) { m.read_at = now(); save(); } }
  },
  boardChat: {
    _d() { db.bchat ||= { topics: [{ id: "bt-x", title: "Dues budget review", audience: "exec", created_by: USERS.board, created_at: hrs(-20), last_activity_at: hrs(-20), last_message_by: USERS.board, message_count: 1 }, { id: "bt-1", title: "January membership meeting agenda", created_by: USERS.board, created_at: hrs(-30), last_activity_at: hrs(-3), last_message_by: "u6", message_count: 2 }],
      posts: [{ id: uuid(), topic_id: "bt-x", author_id: USERS.board, body: "Executive board only: let's review the dues budget before the general meeting.", created_at: hrs(-20) },
              { id: uuid(), topic_id: "bt-1", author_id: USERS.board, body: "Draft agenda: contract update, new officer elections timeline, open floor. Anything to add?", created_at: hrs(-30) },
              { id: uuid(), topic_id: "bt-1", author_id: "u6", body: "Add a 5-minute peer support update please.", created_at: hrs(-3) }], reads: {} }; return db.bchat; },
    async topics() { need(isBoard(), "Board members only."); const d = this._d(); return wait(d.topics.filter(t => t.audience !== "exec" || isExec()).slice().sort((a, b) => b.last_activity_at.localeCompare(a.last_activity_at)).map(t => ({ ...t, read_at: d.reads[t.id]?.read_at || null, muted: !!d.reads[t.id]?.muted }))); },
    async topic(id) { need(isBoard(), "Board members only."); const d = this._d(); const t = d.topics.find(x => x.id === id); return wait(t ? { ...t, posts: d.posts.filter(p => p.topic_id === id).sort((a, b) => a.created_at.localeCompare(b.created_at)).map(p => p.poll_options ? { ...p, votes: (d.votes || []).filter(v => v.post_id === p.id) } : p), read_at: d.reads[id]?.read_at || null, muted: !!d.reads[id]?.muted } : null); },
    async create(title, body, audience = "board", poll = null) { need(isBoard(), "Board members only."); need(audience === "board" || isExec(), "Executive board only."); const d = this._d(); const id = uuid(); d.topics.push({ id, title, audience, created_by: db.me, created_at: now(), last_activity_at: now(), last_message_by: null, message_count: 0 }); const post = await this.post(id, body, poll); return { topic: id, post }; },
    async vote(postId, choices) { const d = this._d(); const p = d.posts.find(x => x.id === postId); need(p?.poll_options, "This poll was not found.");
      need(!p.poll_closed_at && !(p.poll_closes_at && p.poll_closes_at <= now()), "This poll is closed."); need(choices.length <= 1 || p.poll_multi, "Pick one choice.");
      d.votes = (d.votes || []).filter(v => !(v.post_id === postId && v.user_id === db.me)); choices.forEach(c => d.votes.push({ post_id: postId, user_id: db.me, choice: c })); save(); },
    async closePoll(postId) { const d = this._d(); const p = d.posts.find(x => x.id === postId); need(p.author_id === db.me || isAdmin(), "Only the person who made the poll can close it."); p.poll_closed_at ||= now(); save(); },
    async post(topicId, body, poll) { const d = this._d(); const id = uuid(); d.posts.push({ id, topic_id: topicId, author_id: db.me, body, created_at: now(), ...(poll ? { poll_options: poll.options, poll_multi: !!poll.multi, poll_closes_at: poll.closes_at || null, poll_closed_at: null } : {}) }); const t = d.topics.find(x => x.id === topicId); Object.assign(t, { last_activity_at: now(), last_message_by: db.me, message_count: t.message_count + 1 }); d.reads[topicId] = { ...(d.reads[topicId] || {}), read_at: now() }; save(); return id; },
    async removePost(id) { const d = this._d(); const p = d.posts.find(x => x.id === id); d.posts = d.posts.filter(x => x.id !== id); if (p) d.topics.find(t => t.id === p.topic_id).message_count--; save(); },
    async removeTopic(id) { const d = this._d(); d.topics = d.topics.filter(x => x.id !== id); d.posts = d.posts.filter(x => x.topic_id !== id); save(); },
    async markRead(id) { const d = this._d(); d.reads[id] = { ...(d.reads[id] || {}), read_at: now() }; save(); },
    async setMuted(id, muted) { const d = this._d(); d.reads[id] = { ...(d.reads[id] || {}), muted }; save(); },
    async recent(n = 3) { const d = this._d(); return (await this.topics()).slice(0, n).map(t => ({ ...t, last: d.posts.filter(p => p.topic_id === t.id).sort((a, b) => b.created_at.localeCompare(a.created_at))[0] || null })); },
    async unread() { if (!isBoard()) return 0; const d = this._d(); return d.topics.filter(t => (t.audience !== "exec" || isExec()) && t.message_count > 0 && t.last_message_by !== db.me && (!d.reads[t.id]?.read_at || t.last_activity_at > d.reads[t.id].read_at)).length; }
  },

  library: {
    async extra() { return null; },
    async toc(source) { return wait(demoLibrary(source).map(({ id, citation, title, page }) => ({ id, citation, title, page }))); },
    async section(id) { return wait(Object.keys(DEMO_LIB).flatMap(demoLibrary).find(x => x.id === id)); },
    async sections(ids) { return wait(Object.keys(DEMO_LIB).flatMap(demoLibrary).filter(x => ids.includes(x.id))); },
    async searchAll(q, source = "all") {
      const ws = q.toLowerCase().split(/\s+/).filter(w => w.length > 2);
      return wait(Object.keys(DEMO_LIB).filter(k => (source === "all" ? k !== "Seniority" || isBoard() : k === source)).flatMap(demoLibrary)
        .filter(x => ws.some(w => (x.title + " " + x.body).toLowerCase().includes(w))).map(x => ({ id: x.id, source: x.source, citation: x.citation, title: x.title, snippet: x.body.slice(0, 260), rank: 1 })));
    },
    async full(source) { return wait(demoLibrary(source)); },
    async search(source, q) { const w = q.toLowerCase(); return wait(demoLibrary(source).filter(x => (x.title + " " + x.body).toLowerCase().includes(w)).map(x => x.id)); }
  },

  posts: {
    async list() { return wait(db.posts.filter(p => p.status === "approved" || p.author_id === db.me || isAdmin()).sort((a, b) => b.created_at.localeCompare(a.created_at))); },
    async create(p) { const x = { id: uuid(), author_id: db.me, title: p.title || null, body: p.body, parent_id: p.parent_id || null, status: isAdmin() ? "approved" : "pending", created_at: now() }; db.posts.push(x); save(); return x; },
    async remove(id) { db.posts = db.posts.filter(p => p.id !== id && p.parent_id !== id); save(); },
    async pending() { return wait(db.posts.filter(p => p.status === "pending")); },
    async moderate(id, approve, reason) { need(isAdmin(), "Only an administrator can approve posts."); const p = db.posts.find(x => x.id === id); p.status = approve ? "approved" : "rejected"; p.reject_reason = reason || null; log(approve ? "post.approved" : "post.rejected", { post: (p.title || p.body).slice(0, 80), reason }); save(); }
  },

  docs: {
    async list() { return wait(db.documents); },
    async add(d) { db.documents.push({ id: uuid(), title: d.title, category: d.category || "General", url: d.url || "#", created_at: now() }); save(); },
    async remove(doc) { db.documents = db.documents.filter(x => x.id !== doc.id); save(); },
    async open(doc) { if (doc.url === "#") throw new Error("Demo mode: documents are placeholders. In the live app this opens the PDF."); return doc.url; }
  },

  board: {
    async list() { return wait(db.board.filter(b => !b.invite_code || isAdmin()).sort((a, b) => a.sort_order - b.sort_order)); },
    async invite(name, email, title) {
      const code = Array.from({ length: 3 }, () => Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, "X")).join("-");
      db.board.push({ id: uuid(), name, title: title || null, invite_code: code, invite_email: email, sort_order: 100 }); save(); return wait(code);
    },
    async inviteEmail(code) { return wait((db.board.find(b => b.invite_code === code) || {}).invite_email || ""); },
    async updateMine(f) {
      let row = db.board.find(b => b.profile_id === me().id);
      if (!row) { row = { id: uuid(), profile_id: me().id, name: me().full_name, sort_order: 100 }; db.board.push(row); }
      Object.assign(row, { title: f.title || null, phone: f.phone || null, email: f.email || null, note: f.note || null });
      me().title = f.title || null; save(); return wait();
    },
    async save(e) { if (e.id) Object.assign(db.board.find(b => b.id === e.id), e); else db.board.push({ ...e, id: uuid() }); save(); },
    async remove(id) { db.board = db.board.filter(b => b.id !== id); save(); }
  },

  avatar: {
    async urls(paths) { return Object.fromEntries(paths.filter(x => x && x.startsWith("data:")).map(x => [x, x])); },
    async set(blob) {
      const path = blob ? await new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(blob); }) : null;
      db.profiles.find(x => x.id === db.me).avatar_path = path; save(); return path;
    }
  },
  admin: {
    async members() { return wait([...db.profiles].sort((a, b) => a.full_name.localeCompare(b.full_name))); },
    async record(id) {
      need(isAdmin(), "Only an administrator can see member records."); db.ia ||= demoCases();
      const m = db.profiles.find(x => x.id === id), joined = new Date(m.created_at || 0); joined.setHours(0, 0, 0, 0);
      const end = p => p.closed_early_at || p.closes_at;
      const votes = db.polls.filter(p => new Date(p.opens_at) <= new Date() && new Date(end(p)) >= joined)
        .sort((a, b) => end(b).localeCompare(end(a)))
        .map(p => ({ id: p.id, title: p.title, closes_at: end(p), open: new Date(end(p)) > new Date(), voted: db.voters.some(v => v.poll_id === p.id && v.user_id === id) }));
      const pick = c => ({ id: c.id, member_name: c.member_name, case_date: c.case_date, ia_number: c.ia_number, nature: c.nature, punishment: c.punishment, status: c.status });
      const last = n => (n || "").trim().toLowerCase().split(/\s+/).pop(), first = n => (n || "").trim().toLowerCase().split(/\s+/)[0];
      const like = c => !c.member_id && c.member_name.trim().includes(" ") && last(c.member_name) === last(m.full_name)
        && [first(m.full_name), first(m.preferred_name)].some(f => f && (f === first(c.member_name) || (f.length > 2 && first(c.member_name).length > 2 && (f.startsWith(first(c.member_name)) || first(c.member_name).startsWith(f)))));
      return wait({ joined: m.created_at, votes, cases: db.ia.filter(c => c.member_id === id).map(pick),
        suggestions: db.ia.filter(like).map(pick), unlinked: db.ia.filter(c => !c.member_id).map(pick) });
    },
    async linkCase(caseId, memberId) { need(isAdmin(), "Not allowed"); db.ia ||= demoCases(); db.ia.find(c => c.id === caseId).member_id = memberId; save(); },
    async setPreferredName(id, name) {
      need(isAdmin(), "Only an administrator can change this."); await wait(); const u = db.profiles.find(x => x.id === id); if (!u) throw new Error("Member not found.");
      u.preferred_name = (name || "").trim() || null; save();
    },
    async updateMember(id, role, active, title) {
      const p = db.profiles.find(x => x.id === id);
      need(!(p.role === "admin" && (role !== "admin" || !active) && db.profiles.filter(x => x.role === "admin" && x.active).length <= 1), "You cannot remove the last administrator.");
      log("member.updated", { member: p.full_name, role: p.role + " → " + role }); Object.assign(p, { role, active, title: role === "member" ? null : title || null }); const dl = (db.board || []).find(b => b.profile_id === id); if (dl) dl.title = p.title; save();
    },
    async signOutMember(id) { need(isBoard(), "Only board members can do this."); const p = db.profiles.find(x => x.id === id); need(isAdmin() || p.role === "member", "Only an administrator can sign out a board member or administrator."); log("member.signed_out", { member: p.full_name }); save(); return wait(1); },
    async sendReset() { need(isBoard(), "Not allowed"); await wait(); },
    async deleteMember(id) {
      need(isBoard(), "Only board members can delete members."); need(id !== db.me, "You can't delete your own account.");
      const p = db.profiles.find(x => x.id === id); need(isAdmin() || p.role === "member", "Only an administrator can delete a board member or administrator."); log("member.deleted", { member: p.full_name });
      db.profiles = db.profiles.filter(x => x.id !== id); db.board = db.board.filter(b => b.profile_id !== id);
      db.threads = db.threads.filter(t => t.member_id !== id); db.posts = db.posts.filter(x => x.author_id !== id);
      db.voters.forEach(v => { if (v.user_id === id) v.user_id = null; }); save();
    },
    async invites() { return wait(isAdmin() ? db.invites : db.invites.filter(i => i.role === "member")); },
    async createInvites({ count, people }) {
      need(isBoard(), "Only board members can create invite codes."); need(isAdmin() || (people || []).every(p => (p.role || "member") === "member"), "Only an administrator can invite board members or administrators.");
      const made = [...(people || []).map(p => ({ code: code(), full_name: p.full_name, badge_number: p.badge_number, role: p.role || "member" })), ...Array.from({ length: count || 0 }, () => ({ code: code(), full_name: null, badge_number: null, role: "member" }))]
        .map(x => ({ ...x, created_at: now(), used_by: null, revoked: false }));
      db.invites.unshift(...made); log("invites.created", { count: made.length }); save(); return wait(made);
    },
    async revokeInvite(c) { need(isBoard(), "Not allowed"); db.invites.find(i => i.code === c).revoked = true; save(); },
    async audit() { return wait(db.audit); }
  },

  backup: {
    async status() { return wait(db.backup || { on: false }); },
    async newKey() { need(isAdmin(), "Only the security officer can set up backups."); db.backup = { on: true, created_at: now(), last_used_at: null, last_rows: null }; save(); return wait("demo" + "0".repeat(60)); },
    async turnOff() { db.backup = { on: false }; save(); }
  },
  ask: {
    async section(citation) { return wait([{ id: 1, citation, title: "Demo section", body: "DEMO MODE: the full text of " + citation + " appears here in the live app, loaded from your own documents. The text is stored privately in your database, never on the public website." }]); },
    async search(q) { return wait([{ id: 1, citation: "CBA Art. II, §2.4", title: "Demo result for: " + q, snippet: "Matching sections appear here in the live app." }]); },
    async counts() { return wait({ CBA: 153, HR: 114, KCSO: 1329, Bylaws: 24, Seniority: 27 }); },
    async load(rows) { return rows.length; },
    async settings() { return wait({ ask_daily_limit: 20, ask_enabled: true, vote_email_link: true, ...(db.settings || {}) }); },
    async setSetting(k, v) { db.settings = { ...(db.settings || {}), [k]: v }; save(); }
  },

  events: demoList("events", (a, b) => a.starts_at.localeCompare(b.starts_at)),
  reps: { ...demoList("reps", (a, b) => (b.on_call - a.on_call) || a.sort_order - b.sort_order || a.name.localeCompare(b.name)),
    async photoUrls() { return {}; }, async uploadPhoto() { return null; }, async removePhoto() {} },
  inviteRequests: {
    async request(f) { (db.inviteReqs ||= []).unshift({ id: uuid(), full_name: f.name, badge_number: f.badge, email: f.email, phone: f.phone, note: f.note, status: "pending", created_at: now() }); save(); await wait(); },
    async list() { need(isBoard(), "Board members only."); db.inviteReqs ||= [{ id: "rq1", full_name: "Jamie Ortiz", badge_number: "2290", email: "jamie@example.org", note: "Hired in October, road patrol.", status: "pending", created_at: hrs(-6) }]; return wait(db.inviteReqs); },
    async handle(id, approve) {
      need(isBoard(), "Board members only."); const r = db.inviteReqs.find(x => x.id === id); need(r.status === "pending", "This request was already handled.");
      r.status = approve ? "approved" : "declined"; let c = null;
      if (approve) { c = code(); db.invites.unshift({ code: c, full_name: r.full_name, badge_number: r.badge_number, role: "member", email: r.email, created_at: now(), used_by: null, revoked: false }); r.invite_code = c; }
      save(); return wait(c);
    }
  },
  // DEMO discipline records: invented examples, kept in this browser only.
  discipline: {
    async list() { need(isBoard(), "Board members only."); return wait([...(db.ia || (db.ia = demoCases()))].filter(seeCase).sort((a, b) => (b.case_date || "").localeCompare(a.case_date || ""))); },
    async get(id) {
      need(isBoard(), "Board members only."); db.ia ||= demoCases();
      return wait({ case: db.ia.find(c => c.id === id && seeCase(c)) || null, notes: (db.iaNotes || []).filter(n => n.case_id === id), files: (db.iaFiles || []).filter(f => f.case_id === id),
        history: (db.iaHist || []).filter(h => h.case_id === id).sort((a, b) => b.at.localeCompare(a.at)), requests: (db.iaReq || []).filter(r => r.case_id === id) });
    },
    async save(id, f) {
      need(isBoard(), "Board members only."); db.ia ||= demoCases(); db.iaHist ||= [];
      const rep_name = db.profiles.find(p => p.id === f.rep_id)?.full_name || f.rep_name || null;
      if (!id) { const c = { id: uuid(), ...f, rep_name, coverage: f.rep_id ? "covered" : "none", created_by: db.me, created_at: now(), updated_at: now() }; db.ia.push(c); db.iaHist.push({ case_id: c.id, at: now(), actor_id: db.me, action: "created", changes: {} }); save(); return c.id; }
      const c = db.ia.find(x => x.id === id); need(isAdmin() || c.rep_id === db.me || (!c.rep_id && c.created_by === db.me), "Only the assigned Union Rep or an administrator can edit this case.");
      if (f.rep_id && f.rep_id !== c.rep_id) { f.coverage = "covered"; (db.iaReq || []).forEach(r => { if (r.case_id === id && r.response === "pending") r.response = "closed"; }); }
      const changes = {}; Object.entries({ ...f, rep_name }).forEach(([k, v]) => { if (!["member_id", "rep_id"].includes(k) && (c[k] ?? null) !== (v ?? null)) changes[k] = [c[k] ?? null, v ?? null]; });
      Object.assign(c, f, { rep_name, updated_by: db.me, updated_at: now() }); if (Object.keys(changes).length) db.iaHist.push({ case_id: id, at: now(), actor_id: db.me, action: "edited", changes }); save(); return id;
    },
    async remove(id) { need(isAdmin(), "Only an administrator can delete a case."); db.ia = db.ia.filter(c => c.id !== id); log("discipline.case_deleted", {}); save(); },
    async addNote(id, body) { db.iaNotes ||= []; db.iaNotes.push({ id: Date.now(), case_id: id, author_id: db.me, body, created_at: now() }); (db.iaHist ||= []).push({ case_id: id, at: now(), actor_id: db.me, action: "note_added", changes: {} }); save(); },
    async upload(id, file) { db.iaFiles ||= []; db.iaFiles.push({ id: Date.now(), case_id: id, name: file.name, path: id + "/" + file.name, size: file.size, uploaded_by: db.me, created_at: now() }); (db.iaHist ||= []).push({ case_id: id, at: now(), actor_id: db.me, action: "file_added", changes: { name: file.name } }); save(); },
    async fileUrl() { return "data:text/plain,DEMO%20MODE%3A%20files%20are%20stored%20privately%20in%20the%20live%20app."; },
    async requestRep(id, users) {
      need(isBoard(), "Board members only."); db.iaReq ||= []; const c = db.ia.find(x => x.id === id); need(!c.rep_id, "This IA already has a rep.");
      let n = 0;
      db.profiles.filter(p => ["board", "admin"].includes(p.role) && p.active !== false && p.id !== db.me && (!users?.length || users.includes(p.id)) && (users?.length || !c.exec_only || execT(p.title))).forEach(p => {
        if (!db.iaReq.some(r => r.case_id === id && r.user_id === p.id)) { db.iaReq.push({ case_id: id, user_id: p.id, response: "pending", asked_at: now() }); n++; } });
      Object.assign(c, { coverage: "requested", coverage_requested_by: db.me, coverage_requested_at: now() });
      (db.iaHist ||= []).push({ case_id: id, at: now(), actor_id: db.me, action: "rep_requested", changes: { asked: n, whole_board: !users?.length } }); save(); return n;
    },
    async respond(id, accept) {
      need(isBoard(), "Board members only."); const r = (db.iaReq || []).find(x => x.case_id === id && x.user_id === db.me); need(r, "You were not asked to cover this IA.");
      const c = db.ia.find(x => x.id === id);
      if (c.rep_id) { if (r.response === "pending") r.response = "closed"; save(); return c.rep_id === db.me ? "assigned" : "already_covered"; }
      if (accept) { Object.assign(r, { response: "accepted", responded_at: now() }); db.iaReq.forEach(x => { if (x.case_id === id && x.response === "pending") x.response = "closed"; });
        Object.assign(c, { rep_id: db.me, rep_name: db.profiles.find(p => p.id === db.me)?.full_name, coverage: "covered" }); save(); return "assigned"; }
      Object.assign(r, { response: "declined", responded_at: now() }); save();
      return db.iaReq.some(x => x.case_id === id && x.response === "pending") ? "declined" : "nobody";
    },
    async myRequests() { db.ia ||= demoCases(); return wait((db.iaReq || []).filter(r => r.user_id === db.me && r.response === "pending").map(r => ({ ...r, ia_cases: db.ia.find(c => c.id === r.case_id) })).filter(r => r.ia_cases)); },
    async myUncovered() { db.ia ||= demoCases(); return wait(db.ia.filter(c => c.coverage_requested_by === db.me && !c.rep_id && c.coverage === "requested").map(c => ({ ...c, ia_rep_requests: (db.iaReq || []).filter(r => r.case_id === c.id) }))); },
    async upcoming() { if (!isBoard()) return []; db.ia ||= demoCases(); const cut = Date.now() - 6 * 36e5; return wait(db.ia.filter(c => c.interview_at && new Date(c.interview_at) >= cut).sort((a, b) => a.interview_at.localeCompare(b.interview_at))); },
    async removeFile(f) { db.iaFiles = db.iaFiles.filter(x => x.id !== f.id); (db.iaHist ||= []).push({ case_id: f.case_id, at: now(), actor_id: db.me, action: "file_removed", changes: { name: f.name } }); save(); }
  },

  // DEMO: the administrator plays the security officer. All data below is invented.
  security: {
    async isOfficer() { return isAdmin(); },
    async data() { need(isAdmin(), "Not available."); return wait(fakeSecurity()); },
    async resetLogs(confirm) { need(isAdmin(), "Not available."); need(confirm === "RESET", "Type RESET to confirm."); const a = (db.audit || []).length, h = (db.iaHist || []).length; db.audit = []; db.iaHist = []; db.secReset = now(); save(); return { audit: a, security: 0, ia_history: h }; },
    async signOut(userId) { need(isAdmin(), "Not available."); db.secSignedOut = { ...(db.secSignedOut || {}), [userId]: now() }; save(); return 1; },
    async log() {}
  },
  voteLink: {
    fresh() { return !!db.voteLinkAt && Date.now() - new Date(db.voteLinkAt) < 1800e3; },
    expiresAt() { return db.voteLinkAt ? new Date(new Date(db.voteLinkAt).getTime() + 1800e3) : null; },
    async request() { await wait(); return me().email; },
    demoOpen() { db.voteLinkAt = now(); save(); }
  },

  push: {
    async saveSubscription() {},
    async removeSubscription() {},
    async notify() {}
  }
};
