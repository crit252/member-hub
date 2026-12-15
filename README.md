# KCSO FOPLC Member Hub

A free, members-only phone app for the union:

- **Announcements** from the board, with push notifications
- **Secret-ballot voting** on motions and bylaw changes (one vote per member, results hidden until close)
- **Ask the Board**: private member ↔ board conversations
- **Ask the Contract** (optional, AI, board members only): plain-English answers from the FOPLC contract, Kent County HR Manual, KCSO policy, union By-Laws and seniority lists, with quotes checked word for word and tappable citations
- **Community board**: member posts appear after admin approval
- **Documents** (contract, bylaws, minutes), **board directory**, **digital member card**
- **Admin panel**: invite codes, roles, moderation, audit log, all with no coding

It runs as an installable web app (no app store needed) on GitHub Pages + Supabase, both free.

**→ Start with [SETUP-GUIDE.md](SETUP-GUIDE.md).**

Until `js/config.js` is filled in, the app runs in **demo mode** with sample data, so you can try every screen first.

## Files
| Path | What it is |
|---|---|
| `js/config.js` | **The only file you edit.** App name + database connection |
| `supabase/schema.sql` | Database tables and security rules (paste into Supabase SQL Editor) |
| `supabase/functions/notify/index.ts` | Push-notification sender (Supabase Edge Function) |
| `supabase/functions/ask/index.ts` | Ask the Contract answer writer (Supabase Edge Function; calls Claude) |

**The union documents are not in this repository on purpose.** This site is public. The documents are loaded into the private database from the admin screen (setup Step 10).
| `js/app.js` | All screens |
| `js/api-supabase.js` / `js/api-demo.js` | Live database connection / demo data |
| `sw.js`, `manifest.webmanifest`, `icons/` | Makes it installable and enables notifications |
| `.github/workflows/keep-awake.yml` | Pings the free database so it never pauses |
