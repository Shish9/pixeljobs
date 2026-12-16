# Roles & permissions

| Actor | How identified | Can |
| --- | --- | --- |
| Visitor | no session (`anon`) | Read public, active, onboarded profiles; read currencies; read active jobs. Nothing else. |
| Member | signed in (`authenticated`) | Everything a visitor can + read/update **own** profile (allowed columns only) and own settings; manage files in `avatars/<own id>/`. |
| Freelancer | `profiles.is_freelancer` | Edit freelancer details and portfolio; create/publish services and packages (confirmed email); accept/decline/complete incoming requests; send and withdraw proposals on open projects. |
| Client | `profiles.is_client` | Request service packages (confirmed email); cancel own requests; create/publish/pause/close/cancel projects; shortlist, accept, decline and archive proposals on own projects. |
| Employer | `profiles.is_employer` | A mode a Member can switch on, to post Jobs. The flag exists now; posting Jobs arrives with the Jobs tickets (#19+), so it grants no extra access yet. |
| Job seeker | `profiles.is_job_seeker` | A mode a Member can switch on, to find and save Jobs. Saving a Job needs it (enforced in the database); nothing else depends on it yet. |
| Everyone signed in | — | Save services, projects and freelancers privately (and Jobs, with Job seeker mode). All four modes (Freelancer, Client, Employer, Job seeker) can be active on one account; you can never request your own service or propose on your own project. |
| Moderator | `user_roles.role = 'moderator'` | Read all profiles (incl. private / suspended); access `/admin`. Cannot grant roles or edit users directly. |
| Admin | `user_roles.role = 'admin'` | Moderator rights + grant/revoke roles of *other* users (cannot remove own admin role). The admin users screen (`/admin/users`) has "Make moderator" and "Remove moderator" for admins only; moderators don't see them, and an admin's own row and other admins have no role button. Every grant and revoke is written to the moderation log (`role_grant` / `role_revoke`) by a trigger, whoever makes it. |

Enforcement layers: proxy (optimistic redirect) → server guards (`requireViewer`, `requireStaff`) → zod validation →
**RLS policies + column-level GRANTs** (authoritative). Users cannot change `id`, `account_status`, `onboarded_at` or
timestamps, cannot self-grant roles, and cannot read other users' settings.

## Bootstrapping the first admin

After the owner signs up and onboards, run in the Supabase SQL editor:

```sql
insert into public.user_roles (user_id, role)
select id, 'admin' from auth.users where email = 'owner@example.com';
```

## Phase 7 additions

| Data | Visitor | Client / Freelancer | Moderator | Admin |
| --- | --- | --- | --- | --- |
| Conversations + messages | none | only the two participants | **none** | **none** |
| Reviews | published and past `visible_at` | also their own pending reviews; write once per completed engagement | read all, hide/restore via `moderate()` | same |
| Reports | none | file reports, read their own | read all, resolve via `moderate()` | same |
| Moderation log | none | none | read | read |
| Suspend/reinstate users | no | no | members only (not staff) | members and moderators; never self or admins |

All moderation goes through `public.moderate()` (security definer, staff-only, logs every call). Hidden message text is kept in `private.hidden_message_bodies`, unreachable by API roles, so a decision can be reversed.

## Jobs (#19)

- **Employer** (profile mode `is_employer`) can post Jobs. Posting needs a confirmed email, accepting the job posting rules, and stays under 5 new Jobs a day.
- A Member whose Employer mode is switched **off** cannot post new Jobs (the insert policy checks the mode), but can still edit, close, reopen and renew Jobs they already posted. Edits go back to staff review.
- Staff (moderators and admins) approve or reject Jobs from `/admin/jobs` through `public.moderate('job', ref, 'approve' | 'reject' | 'suspend' | 'restore', note)`. Rejecting needs a written reason, which the Employer sees. Every decision is written to the moderation log.
- An Employer can only choose the status `archived` (close). Everything else (`pending_review`, `published`, `rejected`, `suspended`) is set by the database lifecycle trigger or by staff.

## Sourced Jobs (#20)

- Staff (moderators and admins) can post a Job found elsewhere from `/admin/jobs` ("Post a job found elsewhere"). It goes live at once, shows "Posted by PixelJobs, source: X" with a link to the source, and is limited to 50 a day per staff member.
- The poster can close and reopen their own sourced Job. Admins can hide (suspend) and restore any sourced Job, including their own and other admins'. Moderators cannot act on an admin's Jobs.

## Reporting Jobs (#21)

- Any signed-in Member except the owner can report a live Job (Report button on the Job page). 3 different reporters hide it automatically; the log shows this as "PixelJobs (automatic)".
- Staff decide in the reports queue: Hide / Keep hidden, or Restore, or Dismiss. Hidden Jobs that aren't sourced are also listed under "Hidden jobs" on `/admin/jobs`, where staff can restore them. The usual `moderate()` rules apply: nobody acts on their own Job, moderators can't act on another staff member's Job, and admins can act on any sourced Job.
