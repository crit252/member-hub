# KCSO FOPLC Member Hub: Setup Guide

This guide takes you from "folder of files" to "members using the app on their phones." You won't write any code. Each step is clicking, copying, and pasting.

**Time needed:** about 1 to 2 hours, once. **Cost:** $0. The optional AI "Ask the Contract" feature (Step 10) costs a few cents per question, with a monthly cap you set.

| Part | What it does | Free service |
|---|---|---|
| **The app** (the screens members see) | Hosted as a website that installs to the phone's home screen | GitHub Pages |
| **The database** (accounts, votes, messages) | Stores everything securely, with sign-in | Supabase (free plan) |

> **Before you start:** create a union email account, such as a new Gmail like `foplc.memberapp@gmail.com`. Use it for **both** GitHub and Supabase. The app then belongs to the union, not to you personally, and the next board can take over. Write the passwords down in the union's records. Turn on two-step verification for all three accounts.

---

## Step 1: Put the app online (GitHub Pages) · ~15 min

1. Go to **github.com** and sign up with the union email. Pick a username such as `foplc-hub`. It becomes part of the web address.
2. Click the **+** (top right) → **New repository**.
   - Repository name: `app`
   - Choose **Public**. Free hosting requires this. The code has no passwords in it, and all member data stays locked in the database.
   - Click **Create repository**.
3. On the next page, click **uploading an existing file**.
4. Open the `union-app` folder on your computer. Select **everything inside it** and drag it into the browser window: `index.html`, `sw.js`, `manifest.webmanifest`, `.nojekyll`, and the `css`, `js`, `icons`, `vendor`, and `supabase` folders. Click **Commit changes**.
   - *Mac tip:* files starting with a dot are hidden. Press **Cmd + Shift + .** in Finder to show them.
5. Go to **Settings** (top of the repository) → **Pages** (left menu).
   - Under *Build and deployment* → *Branch*, pick **main** and **/(root)**, then **Save**.
6. Wait 1 to 2 minutes and refresh. You'll see: *"Your site is live at `https://foplc-hub.github.io/app/`"*.

**Open that link on your phone.** You'll see the app in **DEMO MODE**, with sample data. You can show it to the board right now. Use the yellow bar at the top to switch between Member, Board member, and Administrator views.

---

## Step 2: Create the database (Supabase) · ~10 min

1. Go to **supabase.com** → **Start your project**, and sign up with the same union email.
2. Click **New project**.
   - Name: `foplc-hub`
   - Database password: click **Generate**, then **save it** in the union's records.
   - Region: **East US** or **Central US**, whichever is closer.
   - Plan: **Free**.
   - Click **Create new project** and wait about 2 minutes.

## Step 3: Load the app's security rules · ~5 min

1. In Supabase, click **SQL Editor** in the left menu.
2. On your computer, open `supabase/schema.sql` with Notepad (Windows) or TextEdit (Mac). Select all (Ctrl/Cmd + A) and copy.
3. Paste it into the SQL Editor and click **Run** (bottom right).
   - If Supabase warns that the query includes "destructive operations," click **Run this query**. That warning comes from the script cleaning up its own old rules when it runs a second time.
4. The **Results** box at the bottom shows **YOUR ADMIN INVITE CODE**, something like `K7QM-2XPA-9DHT`. **Copy it and save it.** You'll use it in Step 6.

> You can safely run this file again at any time. It never deletes members, votes, or messages. If you lose the admin code, run it again and it will show the code again.

## Step 4: Two sign-in settings · ~3 min

1. Left menu → **Authentication** → **Sign In / Providers** (or **Providers**) → **Email**.
   - Turn **OFF** "Confirm email" and click **Save**. The invite code already proves who's a member. Leaving this on would hit Supabase's email limit when many members sign up at once.
   - Leave "Allow new users to sign up" **ON**. Only people with a valid invite code can actually finish signing up.
2. Left menu → **Authentication** → **URL Configuration**.
   - **Site URL:** paste your app link from Step 1, e.g. `https://foplc-hub.github.io/app/`
   - **Redirect URLs** → **Add URL** → paste the same link. Click **Save**.

## Step 5: Connect the app to the database · ~5 min

1. In Supabase, go to **Project Settings** (gear icon) → **API** (or **API Keys** / **Data API**). Copy two things:
   - **Project URL**, which looks like `https://abcdefghijk.supabase.co`
   - The **anon public** key (it may be called the **publishable** key), a long string. **Never** use the key labeled `service_role` or `secret`.
2. Go to your GitHub repository → open the **js** folder → click **config.js** → click the **pencil icon** (Edit).
3. Paste the two values between the quotes:
   ```js
   supabaseUrl: "https://abcdefghijk.supabase.co",
   supabaseAnonKey: "eyJhbGciOi...your-long-key...",
   ```
   While you're here, you can also change `appName`, `unitName`, and `supportEmail`.
4. Click **Commit changes** (twice). Wait about 1 minute.

## Step 6: Create your admin account · ~2 min

1. Open your app link. The yellow DEMO bar should be gone.
2. Tap **Join with invite code** and enter the admin code from Step 3.
3. Fill in your name, email, and a password. You're in, as **Administrator**.

**Then set things up before inviting members:**
- **More → Board directory → + Add** each board member's name, title, phone, and email.
- **More → Documents → + Add document** to upload the contract, bylaws, and recent minutes as PDFs.
- **Home → + New** to post a welcome announcement.
- **More → Admin panel → Invite codes**, then create codes for the other **board members first**. Check "These are board members." Then go to **Members & roles** to set each person's title.

---

## Step 7 (recommended): Phone notifications · ~15 min

Notifications are what make members actually vote. They're sent when a vote opens, an announcement is posted, or the board replies to a member.

1. In the app: **More → Admin panel → Notifications setup → Generate notification keys.** Leave this screen open.
2. **Public key → GitHub:** edit `js/config.js` again and paste the PUBLIC key into `vapidPublicKey: ""`. Commit.
3. **Both keys → Supabase:** left menu → **Edge Functions** → **Secrets** (or **Manage secrets**). Add:
   - `VAPID_PUBLIC_KEY` = the public key
   - `VAPID_PRIVATE_KEY` = the private key
   - `VAPID_SUBJECT` = `mailto:` followed by your union email, e.g. `mailto:foplc.memberapp@gmail.com`
4. **Add the sending function:** **Edge Functions** → **Deploy a new function** → **Via Editor**.
   - Name it exactly: `notify`
   - Delete the sample code. Paste everything from `supabase/functions/notify/index.ts` (open it in Notepad/TextEdit).
   - Click **Deploy function**.
5. On your phone: install the app (see "Installing on phones" below), open it from the home screen, then **More → Notifications → Turn on**. Post a test announcement with "Send a push notification" checked.

> **iPhone note:** Apple only allows notifications for web apps that have been **added to the home screen**. Opening the link in Safari isn't enough. The app explains this to members automatically.

## Step 8 (recommended): Password-reset and voting-link emails · ~15 min

Supabase's built-in email sends only 2 emails an hour, which isn't enough for "Forgot password?" or emailed voting links. Connect a free email sender. The easiest is the union Gmail (up to about 500 emails a day):

1. In that Google account: **Manage your Google Account → Security** → turn on **2-Step Verification** → search for **App passwords** → create one named "Supabase". Copy the 16-letter password.
2. In Supabase: **Authentication → Emails** (or **Settings → Auth**) → **SMTP Settings** → **Enable custom SMTP**:
   - Sender email: your union Gmail · Sender name: `KCSO FOPLC Member Hub`
   - Host: `smtp.gmail.com` · Port: `465` · Username: your union Gmail · Password: the app password
   - **Save**
3. **Authentication → Rate Limits** → set **emails sent per hour** to `200` → **Save**.
4. **Authentication → Emails → Templates → Magic Link** (Supabase only allows this after step 2 is saved) (this is the voting-link email):
   - Subject: `Your FOPLC voting link`
   - Message body: replace it with:
     ```html
     <h2>Your voting link</h2>
     <p>You asked to vote in the KCSO FOPLC Member Hub. Tap the button to open your ballot:</p>
     <p><a href="{{ .ConfirmationURL }}" style="background:#c9a227;color:#0b1f3a;padding:12px 22px;border-radius:8px;text-decoration:none;font-weight:bold">Open my ballot</a></p>
     <p>The link works once, for 30 minutes, and only for you. Don't forward this email.</p>
     <p>If you didn't ask for this, you can ignore it, but please tell the board.</p>
     ```
   - **Save**
5. **Authentication → Sign In / Providers → Email** → **Email OTP Expiration** → `1800` (30 minutes) → **Save**.
6. Test it: in the app, open a TEST vote, tap **Email me my voting link**, and check that the email arrives and opens the ballot.
7. Turn it on for everyone: **More → Admin panel → Require an emailed link to vote**. If email ever has problems during a vote, uncheck the same box and members can vote right after signing in.

## Step 9 (recommended): Keep the free database awake · ~3 min

Free Supabase projects **pause after about a week with no activity**. That could happen over the holidays. The included "keep awake" task pings it twice a week. It may not have uploaded in Step 1, because its folder name starts with a dot. To add it:

1. In your GitHub repository: **Add file → Create new file**.
2. For the name, type exactly: `.github/workflows/keep-awake.yml` (the slashes create the folders).
3. Paste the contents of `.github/workflows/keep-awake.yml` from the app folder. Click **Commit changes**.
4. Click the **Actions** tab → **Keep database awake** → **Run workflow** to test it. A green check means it works.

> GitHub turns off scheduled tasks in repositories with no changes for 60 days. If you get an email from GitHub saying so, click the link to re-enable it. If the database ever does pause, log in to Supabase and click **Restore project**. Nothing is lost.

## Step 10 (optional): Turn on "Ask the Contract" · ~20 min

**Board members and admins only.** To keep costs down, regular members don't see this tool. Their Ask tab goes straight to **Message the board**, and a board member looks up the answer. Board members type a question, like "Can I have a rep at an IA interview?", and get a plain-English answer drawn **only** from the FOPLC contract, the Kent County HR Manual, KCSO Policy & Procedure, the union By-Laws, and the seniority lists (Road Patrol, Sergeant, and Dispatch), with the exact language quoted and the section numbers to tap and read. Every quote is checked word-for-word against the documents before the answer is shown.

> **This is the one part that isn't free.** The answers are written by Claude, made by Anthropic, which charges a small amount per question. With the default model (Claude Sonnet 5.5), expect roughly **5 to 15 cents per question**; a couple of questions a week comes to about $1 a month. You set a hard monthly limit, so the bill can never surprise you. Everything else in the app stays free.

**A. Create the Anthropic account (pays for the answers)**
1. Go to **console.anthropic.com** and sign up with the **union email**.
2. **Settings → Billing**: add a card (the union's) and buy a small amount of credit, e.g. $25.
3. **Settings → Limits**: set a **monthly spend limit**, e.g. $25. When it's reached, Ask the Contract pauses until next month. Nothing else in the app is affected.
4. **Settings → API Keys → Create Key**. Name it `member-hub`. **Copy it now**, because it's only shown once. Treat it like a password: never put it in GitHub or email it.

**B. Give the key to your database (Supabase)**
1. Supabase → **Edge Functions → Secrets** → add `ANTHROPIC_API_KEY` = the key you copied.
2. **Edge Functions → Deploy a new function → Via Editor**. Name it exactly `ask`. Delete the sample code and paste everything from `supabase/functions/ask/index.ts`. Click **Deploy function**.
3. **SQL Editor**: run `supabase/schema.sql` again, the same way as Step 3. This adds the document tables. It's safe, and nothing existing is touched.
4. In GitHub, upload the updated app files (`js/`, `css/`, `sw.js`) the same way as Step 1. **Don't upload** `js/config.js` over the one you already filled in.

**C. Load the documents (inside the app)**
1. In the app: **More → Admin panel → Ask the Contract setup**.
2. Tap **Choose File** and pick **`FOPLC-documents-for-Ask-the-Contract.json`**. It's the separate file that came alongside the app folder. Tap **Load documents**. It takes about a minute: 153 contract sections, 114 HR sections, 1,329 KCSO policy sections, 24 By-Laws sections, and 27 seniority-list sections.
3. Open the **Ask** tab and try a question.

> ⚠️ **Never upload the documents file to GitHub.** Your GitHub site is public. The documents file goes only into the app through this setup screen, which stores it in your private database where only signed-in members can read it.

**Settings on that same screen:**
- **On/off switch:** pause Ask the Contract at any time.
- **Daily limit per board member:** default **20 questions a day**. This stops one person from running up the bill.
- **Updating a document:** when the contract or a policy changes, send me the new version and I'll make a new documents file. Load it the same way, and it replaces the old one.

**Seniority lists:** board members can ask things like "Where is Smith on the Road Patrol list?" or "Where am I on the seniority list?" For "I" and "me" the app tells the AI the board member's name as it appears in the app, so enter names the same way they appear on the lists (Admin panel → Members & roles). Only board members and admins can read the documents, including the seniority lists. **When a new seniority list comes out, send it to me and I'll make an updated documents file.** Each answer gives the list's "last updated" date.

**Who sees what:** every question asked is visible to the whole board, with names, under **More → Questions asked in Ask the Contract**. The question screen says so. Regular members can't open the tool or read the documents. This is enforced by the database and the server, not just hidden in the app.

**Changing the cost** (optional): in Supabase **Edge Functions → Secrets**, add `ANSWER_MODEL`:
| Value | Cost per question (rough) | Quality |
|---|---|---|
| *(not set)*, which is `claude-sonnet-5-5` | 5 to 15¢ | Very good. The default |
| `claude-opus-5-5` | 10 to 40¢ | Best on tricky contract language |
| `claude-haiku-5-5` | under 1¢ | Fine for simple look-ups, weaker on tricky interpretation |

Check actual cost in the Anthropic console (**Usage**) after the first week and adjust.

---

## Step 11 (optional): Your private Security monitor · ~2 min

The Security monitor shows who's online, every sign-in and sign-out with the device and internet (IP) address, each member's devices, alerts (a new device, many devices, an IP shared by several members, a disabled account still signed in) and a **Sign out everywhere** button. It never shows how anyone voted.

Only accounts you add can see it. Other admins don't see it or its menu item. To add yourself: Supabase → **SQL Editor** → **New query**, paste this with **your login email**, and click **Run**:

```sql
insert into public.security_officers(user_id)
select id from public.profiles where lower(email) = lower('YOUR-EMAIL@example.com')
on conflict do nothing;
```

Then reload the app: **More → Security monitor**. To remove someone, run `delete from public.security_officers where user_id = (select id from public.profiles where lower(email) = lower('THEIR-EMAIL'));`

Members are told in **More → How voting & privacy work** that sign-ins, device type and IP address are recorded for account security. They aren't told who can see the records. Keep that notice in place: recording people without telling them can break their trust, and possibly rules on member privacy.

## Rolling it out to members

1. **Admin panel → Invite codes.** Paste your roster, one member per line, as `Name, Badge #`, and click **Create codes**.
2. Send each member their code:
   - Tap **Send** next to a code to text or email it from your phone. The message includes the link and instructions.
   - Or click **Download unused codes (spreadsheet)** to mail-merge, or print slips to hand out at a meeting.
3. **Launch at a meeting.** Put the link on screen and have everyone install it together. This is how unions get the most sign-ups. Then run a simple non-binding poll ("Which meeting time works best?") so people try voting once.
4. Each code works once. If someone loses theirs, revoke it and make a new one.

### Installing on phones (share this with members)
- **iPhone:** open the link in **Safari** → tap **Share** (□↑) → **Add to Home Screen** → **Add**.
- **Android:** open the link in **Chrome** → **⋮** menu → **Install app**.
- The app has a **More → Install the app** page with these same steps.

---

## Day-to-day: everything happens inside the app

| Task | Where |
|---|---|
| Post news | Home → **+ New** (board & admins) |
| Start a vote | Votes → **+ Create a new vote** (admins) |
| Close a vote early / see who voted | Open the vote → Admin buttons |
| Answer member questions | **Ask** tab → **Message the board** → "Needs reply" |
| Look up a contract or policy answer (board only) | **Ask** tab → **Ask the contract** |
| See what the board has asked Ask the Contract | More → **Questions asked in Ask the Contract** |
| Pause Ask the Contract / change daily limit / load new documents | Admin panel → **Ask the Contract setup** |
| Approve community posts | More → Admin panel → **Approve posts** |
| Add a member / lost code | Admin panel → **Invite codes** |
| Someone leaves the unit | Admin panel → **Members & roles** → tap name → uncheck **Active** |
| Make someone board/admin | Admin panel → **Members & roles** → change Role |
| Review admin activity | Admin panel → **Audit log** |

**Never delete members in the Supabase dashboard.** Use **Active → off** in the app instead. That keeps vote records complete.

---

### Removing someone

Admins: **Admin panel → Members & roles**. Board members: **More → Members & invite codes**. Tap the person. Board members can act on regular members only; admins on anyone but themselves.
- **Send password reset email** sends them a link to set a new password (for a member who's locked out or forgot it). Members can also tap **Forgot password?** on the sign-in screen.
- **Uncheck Active member** (admins only) to block them right away and sign them out of every device. Use this if they might come back; you can turn them on again later.
- **Delete member** (type DELETE to confirm) permanently removes their login, profile, private board messages and community posts. Ballots they cast stay counted; the voter list shows "Former member". Their email is freed for a future invite.
- **Sign out everywhere** ends their sessions without blocking them, for example after a lost phone.

### Home screen, Events, Resources, Reps & Peer Support

- **Home** shows big buttons for every part of the app. Board members and admins also see a **Needs a response** box at the top, listing member messages waiting on the board, invite requests and (for admins) posts to approve. It says "All clear" when nothing is waiting.
- **Events** (More → Events): board members and admins tap **+ Add an event**, with date, time, location and details. Leave **Send a notification to members** checked to alert everyone's phone. Members see the list and can tap **Add to my calendar**.
- **Resources** (More → Resources): board members add phone numbers and links, grouped by category (for example EAP, peer support, critical incident line, FOP Legal Defense Plan, benefits, County HR). Members tap to call. Check every number before posting it.
- **Peer Support** (More → Peer Support): board members tap **+ Add a peer support member** to add someone with photo, job title, assignment, phone, email, a "Get to know me" bio, outside interests and an **On call now** switch. Members tap a person to read their bio, then call, text or email; they can't change anything. Photos are stored privately and only signed-in members can see them. The 2027 CISM Peer Support Team (37 people) is already loaded; when the team changes, edit or delete a listing, or add a new one with **+ Add a rep or peer supporter**.

### Seniority dates

New members enter their **seniority date** when they sign up: the Union Date from the Road Patrol or Sergeant seniority list, or the hire date for Dispatch. The app quietly compares it with the union's seniority lists. If it doesn't match, the member is asked to double-check before joining. They can still keep their date, and the board sees it flagged.

- The date shows on the member's card as **Seniority date**. Members who joined earlier add it under **More → My profile**.
- In **Members & roles**, a member whose date differs shows **Seniority date differs from list**. Tap them to see both dates.
- Members never see the list's dates through this check. The full lists are visible to board members only.
- When a new seniority list comes out, send it to Claude to reload it.

### IA rep coverage

When IA calls about a new interview, open **Discipline → + New IA case**. Enter the member's name, the **interview date & time**, location and nature. Leave **Union Rep** on **Not set yet: ask board members to cover**, then choose **Ask the whole board** or **Ask specific board members**.

- Those board members get a phone notification with the date, time and nature (never the member's name) and a **Can you cover?** item on Home. The first to tap **I can cover** becomes the rep, and everyone asked is told it's covered.
- If everyone you asked says they can't, you're notified. Open the case and tap **Ask more board members** (or the whole board).
- Scheduled interviews show for board members only, in **Events** (marked Board only) and under **Upcoming IA interviews** on Home.
- Whoever entered the case can keep editing it until a rep is assigned. After that, the rep and administrators can edit it.

### Invite requests

A coworker without a code taps **Request an invite** on the sign-in screen and enters their name, badge number and email. It appears in the board's **Needs a response** box and under **Members & invite codes → Invite requests**.

- **Approve & send code** creates a one-time member code and opens your email with the invitation ready to send. Confirm the person is a member first.
- **Decline** sends nothing.
- The form doesn't say whether an email already has an account, and it limits repeat requests, so it can't be used to check who's a member.

### Discipline (IA cases)

**More → Discipline (IA cases)** is for board members and admins only. Regular members can't see it or open it. Each case has the member's name, date, IA number, IA administrator, Union Rep, nature, disposition, punishment, narrative, status (open/closed), grievance details, dated notes and private file attachments (up to 50 MB each).

- Any board member can add a case and read every case.
- The assigned Union Rep and administrators can edit a case, add notes and attach or remove files.
- Only administrators can delete a case (type DELETE to confirm). A copy of the deleted details stays in the case history.
- Every change is recorded in the case's **History** with who, when, and the old and new values.
- **Spreadsheet** downloads the cases on screen. Keep that file private.

The free plan includes 1 GB of file storage for the whole app. Long audio or video recordings use it up fast; keep big recordings in a private union Google Drive folder and attach only documents.

### Birthday messages
The same hourly job also sends each member a "🎂 Happy birthday" phone notification at about 8 AM (Michigan time) on their birthday. Dates of birth are kept in a private table that only the member and administrators can read; the board sees only the names of members whose birthday is today.

### Event reminders
About **one day before** each event, the app sends a phone reminder ("⏰ Tomorrow: …"). Board-only events remind only the board. Events posted less than a day ahead don't get a reminder, because the "new event" notification already went out. If you change an event's date or time, it gets reminded again.

This runs on its own every hour. It's set up once:
1. The `event-reminders` function is deployed with **Verify JWT turned off**. It checks a private key instead.
2. A random private key is saved twice: as the function secret `CRON_SECRET` and in **Vault** as `event_reminder_secret`.
3. The `pg_cron` and `pg_net` extensions are on, and an hourly job named `event-reminders` (at 7 minutes past each hour) calls the function with the key from Vault.

To turn reminders off: Supabase → Integrations → Cron → `event-reminders` → disable.

## How the secret ballot works (for the board's records)

- Only active members who signed up with a one-time invite code can vote, and each member can vote once per motion. The database enforces this, not just the app.
- Casting a vote does two separate things: it marks the member as "voted" on a sign-in list, and it adds +1 to a running count for their choice. **No record anywhere pairs a member with a choice.**
- Nobody, including admins, can see results until the vote closes.
- Motions can't be edited once published, and a vote with ballots can't be deleted.
- Every admin action (votes created or closed, roles changed, posts approved, invites made) goes into an audit log that can't be edited from the app.

**Limits to be honest about:** This is the right tool for motions, bylaw votes, and member surveys. For **officer elections and contract ratification**:
- Check the FOPLC constitution and your bylaws to confirm they allow electronic voting. Amend them first if needed.
- Consider an independent election service (for example ElectionBuddy, Simply Voting, or BallotPoint) that can certify results.

Whoever holds the Supabase account login has deep technical access to the database. Keep that login limited to one or two trusted officers, with two-step verification on.

---

## Costs and limits (free plans)

- **Supabase free:** up to 50,000 monthly users, 500 MB database (millions of messages), and 1 GB of documents. A union of a few hundred members will use a tiny fraction.
- **GitHub Pages:** free for public repositories.
- **Ask the Contract (optional, Step 10):** paid per question to Anthropic, about 5 to 15¢ each on the default model (Sonnet 5.5), capped by the monthly limit you set in the Anthropic console. The documents use about 3 MB of the 500 MB free database.
- **Optional:** a custom web address like `app.foplc-unit.org` costs about $12/year. Add it under GitHub Settings → Pages → Custom domain.
- **If you ever want App Store / Google Play listings:** Apple charges $99/year and Google $25 one time. The same app can be wrapped for the stores later (for example with PWABuilder.com).

## Troubleshooting

| Problem | Fix |
|---|---|
| App still shows DEMO MODE | Check `js/config.js` has both values in quotes, then wait 1 to 2 minutes and refresh. |
| "That invite code isn't valid" | Code was already used, revoked, or mistyped. Make a new one. |
| Member can't sign in at all | Admin panel → Members: make sure they're **Active**. Have them use "Forgot password?" (needs Step 8). |
| Notifications don't arrive on iPhone | App must be opened from the **home screen icon**, and iOS must be 16.4 or newer. Then More → Notifications → Turn on. |
| App looks out of date after a change | Close and reopen the app (it refreshes itself automatically). |
| Ask the Contract says "Coming soon" | The documents aren't loaded yet. Admin panel → Ask the Contract setup → load the file (Step 10C). |
| Ask the Contract says it "isn't available right now" | Check the `ask` function is deployed and `ANTHROPIC_API_KEY` is set. Check the Anthropic console for credit balance or the monthly limit. |
| An answer looks wrong | Tap the cited section to read the actual text. The written answer can be wrong, but the quotes are checked word for word. Check the cited sections before passing an answer on to a member. |
| Supabase says project is paused | Log in → **Restore project**. Then do Step 9. |
