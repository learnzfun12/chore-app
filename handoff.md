# Handoff: Chore Rewards App ("Quest Board")

Status: Concept + interactive prototype complete. Ready for architecture/build phase.
Prototype file: `chore-quest-prototype.html` (included in full below).

## 0. Platform Decision (resolved after initial handoff)

- **Target: Progressive Web App (PWA).** Not a native app, not App Store/Play Store distribution.
- **Devices**: family-only use across iPhone, Samsung Galaxy / other Android phones, and iPad — installed via "Add to Home Screen," not downloaded from a store.
- **Why**: fastest to build, single codebase, no app store accounts/review needed, good enough feel for a private family tool.
- **Known PWA constraints to design around**:
  - Push notifications are limited/unreliable on iOS Safari (improving but not fully reliable as of early 2026) — don't make core functionality depend on push; use in-app badges/counts as the primary signal, notifications as a bonus if feasible.
  - Camera access (for optional photo-proof chore verification) works via standard web APIs (`<input type="file" capture>` or `getUserMedia`) — fine for PWA, just don't assume native-camera-app polish.
  - Needs a manifest.json + service worker for installability and basic offline support.
  - Should be built responsive/mobile-first but needs to work reasonably on iPad's larger screen too.

---

## 1. Project Summary

A household chore app where members complete chores ("quests") to earn points
("sparks"), which are redeemed for prizes. Two roles: **Admin** (parent/manager)
and **Member** (kid/roommate). Default assumed context: **family with kids**,
but the core loop generalizes to roommates or general habit-gamification.

## 2. Core Loop (do not change without deliberate redesign)

```
Chore Created → Assigned → Marked Complete by Member → Pending Approval
→ Admin Approves/Rejects → Points Awarded → Points Redeemed for Prize
```

The **approval step is a deliberate, load-bearing design decision** — not a
placeholder. Removing it (i.e. auto-awarding points on self-completion) defeats
the purpose of the app; kids/members would mark everything done instantly with
no verification. If a "trust mode" is ever added, it must be an explicit opt-in
toggle per chore or per member, not the default.

## 3. Requirements Gathered

### Roles
- **Admin**: creates/edits chores, sets point values, approves/rejects completions, creates/edits prizes, manages members.
- **Member**: views assigned chores, marks complete, views points balance/history, redeems prizes.

### Functional requirements
- Recurring chores (daily/weekly/one-time) — should auto-reset rather than requiring manual recreation.
- Points ledger must be an **immutable append-only log** (source of truth), not just a mutable balance field — needed for history, auditing, undo.
- Reward store: prizes have a point cost and optional stock/redemption limits.
- Redemption can be **auto-fulfilled** (e.g. "30 min screen time") or **requires admin fulfillment** (e.g. physical prize) — needs a flag per prize.
- Multi-member households: decide per-family whether prize pool/points are shared or individual (open decision, see §6).

### Gamification (secondary, layer on top of core loop)
- Streaks (consecutive days completed)
- Progress indicator toward next reward (built into prototype as the "trail")
- Badges/levels (cosmetic, not yet built)
- Point animations on approval (nice-to-have polish, not yet built)

## 4. Architecture Decisions Made

### Data model (conceptual — not yet implemented in real backend/DB)

**User**
- id, name, role (`admin` | `member`), avatar, points_balance *(derived, not authoritative — see ledger note)*

**Chore**
- id, title, description, points_value, assigned_to, recurrence (`daily` | `weekly` | `once`), due_date, status (`open` | `pending` | `approved` | `rejected`), photo_proof_url (optional)

**Prize**
- id, title, description, point_cost, stock_limit (nullable = unlimited), fulfillment_type (`auto` | `manual`), image

**Redemption**
- id, user_id, prize_id, points_spent, status (`requested` | `fulfilled`), timestamp

**PointsLedger**
- id, user_id, source_type (`chore` | `redemption`), source_id, amount (signed +/-), timestamp
- **Decision: balance is always derived by summing this ledger, never stored/edited directly.** This was called out explicitly to preserve audit history and allow safe corrections.

### Key open design questions (NOT yet decided — flag to user before assuming)
1. Do points expire, or persist forever? (Leaning: persist forever, for simplicity.)
2. Do missed/incomplete chores dock points (negative points)? (Optional toggle, not default — punitive framing risk.)
3. Multi-kid households: shared prize pool vs. individual balances? Leaderboard vs. no leaderboard? (Leaderboards flagged as a sibling-rivalry risk — avoid as a default-on feature.)
4. Photo-proof verification: optional upgrade to the approval flow, not required for v1.

## 5. Constraints / What NOT to Change

- **Do not remove or bypass the pending-approval step** in the core loop (see §2).
- **Do not replace the points ledger with a simple mutable balance column** — history/audit requirement is explicit.
- **Do not default to sibling leaderboards** for multi-member households — competitive framing was flagged as a risk, not a decision to ship.
- **Do not make negative-points/chore-penalties the default behavior** — must be opt-in if built.
- Visual/brand direction (see §7) — the "quest/spark" framing and palette were deliberately chosen to avoid generic AI-app defaults (cream+terracotta, dark+neon, broadsheet-serif). Keep this identity unless the user explicitly wants a re-theme.

## 6. Screens Specified (some prototyped, some not yet)

| Screen | Status |
|---|---|
| Home / Dashboard | ✅ Prototyped |
| Quest (chore) list, all chores | ✅ Prototyped |
| Approval queue (parent) | ✅ Prototyped (inline in Quests tab, not a separate screen) |
| Rewards store | ✅ Prototyped |
| Chore detail page | ❌ Not built |
| Chore builder (create/edit) | ❌ Not built — stubbed with a toast placeholder in prototype |
| Prize builder (create/edit) | ❌ Not built — stubbed with a toast placeholder in prototype |
| Points history / progress chart | ❌ Not built |
| Profile / settings / multi-member switching | ❌ Not built |

## 7. Visual Design System (established in prototype)

- **Concept**: chores framed as "quests," points framed as "sparks" — avoids childish clip-art while staying playful.
- **Palette**: soft sage-white background (`#F4F7F2`), deep teal-black ink (`#16302C`), gold/spark accent (`#E8AC3E`, deep `#C98C1F`), coral energy accent (`#E85D42`, deep `#C74228`), mint card fill (`#DCEDE3`), hairline `#CFDDD5`.
- **Type**: Fredoka (rounded display, headers/numbers-with-personality), Inter (body/UI text), JetBrains Mono (data — points, labels, counts).
- **Signature element**: the "trail" progress bar on the Home balance card — shows spark balance progressing toward the next named reward, rather than a bare number.
- **Layout**: mobile phone-frame, bottom tab nav (Home / Quests / Rewards), role toggle (Kid/Parent) in the top bar for prototype purposes — in a real app this would be actual authenticated roles, not a UI toggle.

## 8. What's Built vs. Not

**Built (working interactive prototype, vanilla HTML/CSS/JS, no framework):**
- Home tab: spark balance, progress trail, today's quests
- Quests tab: full chore list, complete → pending → approve/reject flow, pending-count badge for admin
- Rewards tab: prize grid, redeem flow with insufficient-balance messaging
- Kid/Parent mode toggle (simulates role-based views client-side only)

**Not built — logical next steps:**
1. Real data layer / backend (current prototype has all data hardcoded in a JS array, resets on page reload)
2. Authentication + real multi-user role separation (replace the UI toggle)
3. Chore builder form (create/edit/assign/set recurrence)
4. Prize builder form (create/edit/set stock/fulfillment type)
5. Points history view backed by the ledger model in §4
6. Recurring-chore auto-reset logic (cron/scheduled job or on-load reset)
7. Decide and implement the open questions in §4 (point expiry, penalties, multi-kid pool/leaderboard)
8. Push notifications (chore due, chore approved, reward redeemed)
9. Photo-proof upload flow (optional v1.5 feature)

## 9. Suggested Immediate Next Steps for Claude Code

1. Stand up a real backend/data layer implementing the models in §4, suited to a PWA target (e.g. a lightweight API + SQLite/Postgres, or a hosted backend-as-a-service like Supabase/Firebase to avoid managing infra for a family-scale app — Claude Code's call based on simplicity for a non-technical maintenance burden).
2. Wire the existing prototype's UI logic (`completeQuest`, `approveQuest`, `rejectQuest`, `redeem` in the JS below) to real API calls instead of local array mutation.
3. Replace the Kid/Parent UI toggle with real auth-based role gating.
4. Build the Chore Builder and Prize Builder forms (currently stubbed with placeholder toasts).
5. Implement the ledger-backed points history screen.
6. Revisit open questions in §4 with the user before building multi-member/leaderboard features.

---

## 10. Full Prototype Code

Below is the complete, working prototype (`chore-quest-prototype.html`) referenced above.
It is self-contained (no build step, no dependencies beyond Google Fonts) and can be run
by opening directly in a browser. Use this as the reference implementation for interaction
logic and visual design tokens when building the real app.

```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Quest Board — Chore App Prototype</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500;700&display=swap" rel="stylesheet">
<style>
  :root{
    --bg: #F4F7F2;
    --ink: #16302C;
    --ink-soft: #4C645F;
    --card: #FFFFFF;
    --mint: #DCEDE3;
    --line: #CFDDD5;
    --gold: #E8AC3E;
    --gold-deep: #C98C1F;
    --coral: #E85D42;
    --coral-deep: #C74228;
    --radius: 20px;
  }
  *{box-sizing:border-box;}
  body{
    margin:0;
    background: linear-gradient(180deg,#E9F0EB 0%, #F4F7F2 40%);
    font-family:'Inter',sans-serif;
    color:var(--ink);
    display:flex;
    justify-content:center;
    padding:32px 16px;
    min-height:100vh;
  }
  .stage{
    display:flex;
    gap:28px;
    align-items:flex-start;
    flex-wrap:wrap;
    justify-content:center;
  }
  .intro{
    max-width:280px;
    padding-top:24px;
  }
  .intro h1{
    font-family:'Fredoka',sans-serif;
    font-size:28px;
    margin:0 0 10px;
    line-height:1.15;
  }
  .intro p{
    font-size:14px;
    color:var(--ink-soft);
    line-height:1.55;
  }
  .intro .tag{
    display:inline-block;
    background:var(--mint);
    color:var(--ink);
    font-family:'JetBrains Mono',monospace;
    font-size:11px;
    padding:4px 10px;
    border-radius:999px;
    margin-bottom:14px;
    letter-spacing:0.03em;
  }

  /* Phone frame */
  .phone{
    width:380px;
    height:780px;
    background:var(--ink);
    border-radius:44px;
    padding:14px;
    box-shadow: 0 30px 60px -20px rgba(22,48,44,0.45);
  }
  .screen{
    width:100%;
    height:100%;
    background:var(--bg);
    border-radius:32px;
    overflow:hidden;
    display:flex;
    flex-direction:column;
    position:relative;
  }
  .notch{
    position:absolute;
    top:0; left:50%; transform:translateX(-50%);
    width:130px; height:22px;
    background:var(--ink);
    border-radius:0 0 16px 16px;
    z-index:5;
  }

  /* Top bar */
  .topbar{
    padding:34px 20px 14px;
    display:flex;
    align-items:center;
    justify-content:space-between;
  }
  .topbar .who{
    display:flex;
    align-items:center;
    gap:10px;
  }
  .avatar{
    width:38px;height:38px;border-radius:12px;
    background:var(--coral);
    display:flex;align-items:center;justify-content:center;
    font-family:'Fredoka',sans-serif;
    color:white;
    font-size:16px;
  }
  .who-name{ font-family:'Fredoka',sans-serif; font-size:16px; }
  .who-role{ font-size:11px; color:var(--ink-soft); }

  .mode-toggle{
    display:flex;
    background:var(--mint);
    border-radius:999px;
    padding:3px;
    font-family:'JetBrains Mono',monospace;
    font-size:11px;
  }
  .mode-toggle button{
    border:none;
    background:transparent;
    padding:6px 12px;
    border-radius:999px;
    cursor:pointer;
    color:var(--ink-soft);
    font-family:inherit;
    font-size:11px;
  }
  .mode-toggle button.active{
    background:var(--ink);
    color:white;
  }

  .content{
    flex:1;
    overflow-y:auto;
    padding:4px 20px 100px;
  }
  .content::-webkit-scrollbar{display:none;}

  /* Spark balance + trail (signature element) */
  .balance-card{
    background:var(--ink);
    border-radius:24px;
    padding:20px;
    color:white;
    margin-bottom:18px;
    position:relative;
    overflow:hidden;
  }
  .balance-card .label{
    font-family:'JetBrains Mono',monospace;
    font-size:11px;
    color:#9DBDB4;
    letter-spacing:0.04em;
  }
  .balance-card .amount{
    font-family:'Fredoka',sans-serif;
    font-size:38px;
    margin:2px 0 14px;
    display:flex;
    align-items:baseline;
    gap:6px;
  }
  .balance-card .amount .unit{ font-size:15px; color:var(--gold); font-family:'Inter',sans-serif; font-weight:600;}

  .trail{
    display:flex;
    align-items:center;
    gap:0;
    margin-top:4px;
  }
  .trail-track{
    flex:1;
    height:8px;
    background:rgba(255,255,255,0.12);
    border-radius:999px;
    position:relative;
    overflow:visible;
  }
  .trail-fill{
    height:100%;
    background:linear-gradient(90deg,var(--gold-deep),var(--gold));
    border-radius:999px;
    transition:width .5s ease;
  }
  .trail-goal{
    font-size:11px;
    color:#C9DCD6;
    margin-top:8px;
  }
  .trail-goal b{ color:var(--gold); font-weight:600;}

  .section-title{
    font-family:'Fredoka',sans-serif;
    font-size:17px;
    margin:22px 0 10px;
    display:flex;
    align-items:center;
    justify-content:space-between;
  }
  .section-title .count{
    font-family:'JetBrains Mono',monospace;
    font-size:11px;
    color:var(--ink-soft);
    background:var(--mint);
    padding:2px 9px;
    border-radius:999px;
  }

  /* Quest card */
  .quest{
    background:var(--card);
    border:1px solid var(--line);
    border-radius:16px;
    padding:14px 14px;
    margin-bottom:10px;
    display:flex;
    align-items:center;
    gap:12px;
    transition:opacity .3s, transform .3s;
  }
  .quest.done{ opacity:0.55; }
  .quest-check{
    width:26px;height:26px;
    border-radius:8px;
    border:2px solid var(--line);
    flex-shrink:0;
    cursor:pointer;
    display:flex;align-items:center;justify-content:center;
    font-size:14px;
    color:transparent;
    transition:all .15s;
  }
  .quest-check.checked{
    background:var(--gold);
    border-color:var(--gold-deep);
    color:white;
  }
  .quest-check.pending{
    border-color:var(--coral);
    color: var(--coral);
    font-size: 10px;
    font-family:'JetBrains Mono',monospace;
  }
  .quest-body{ flex:1; }
  .quest-title{ font-size:14px; font-weight:600; }
  .quest-meta{ font-size:11.5px; color:var(--ink-soft); margin-top:2px;}
  .quest-points{
    font-family:'JetBrains Mono',monospace;
    font-size:13px;
    font-weight:700;
    color:var(--gold-deep);
    white-space:nowrap;
  }
  .approve-btn{
    font-family:'Inter',sans-serif;
    font-size:11px;
    font-weight:600;
    background:var(--ink);
    color:white;
    border:none;
    padding:7px 10px;
    border-radius:10px;
    cursor:pointer;
  }
  .reject-btn{
    font-family:'Inter',sans-serif;
    font-size:11px;
    font-weight:600;
    background:transparent;
    color:var(--coral-deep);
    border:1px solid var(--line);
    padding:7px 10px;
    border-radius:10px;
    cursor:pointer;
    margin-left:6px;
  }

  /* Rewards grid */
  .rewards-grid{
    display:grid;
    grid-template-columns:1fr 1fr;
    gap:10px;
  }
  .reward{
    background:var(--card);
    border:1px solid var(--line);
    border-radius:16px;
    padding:14px;
    display:flex;
    flex-direction:column;
    gap:8px;
  }
  .reward-emoji{ font-size:26px; }
  .reward-title{ font-size:13.5px; font-weight:600; line-height:1.3;}
  .reward-cost{
    font-family:'JetBrains Mono',monospace;
    font-size:12px;
    color:var(--gold-deep);
    font-weight:700;
  }
  .redeem-btn{
    margin-top:2px;
    border:none;
    border-radius:10px;
    padding:8px;
    font-size:12px;
    font-weight:600;
    font-family:'Inter',sans-serif;
    cursor:pointer;
    background:var(--ink);
    color:white;
  }
  .redeem-btn:disabled{
    background:var(--line);
    color:var(--ink-soft);
    cursor:not-allowed;
  }

  .add-fab{
    position:absolute;
    right:20px;
    bottom:96px;
    width:48px;height:48px;
    border-radius:16px;
    background:var(--coral);
    color:white;
    border:none;
    font-size:24px;
    box-shadow:0 10px 20px -6px rgba(232,93,66,0.6);
    cursor:pointer;
    display:flex;align-items:center;justify-content:center;
  }

  /* bottom nav */
  .navbar{
    position:absolute;
    left:0;right:0;bottom:0;
    background:var(--card);
    border-top:1px solid var(--line);
    display:flex;
    padding:10px 10px 16px;
  }
  .navbtn{
    flex:1;
    border:none;
    background:transparent;
    display:flex;
    flex-direction:column;
    align-items:center;
    gap:3px;
    font-family:'Inter',sans-serif;
    font-size:10.5px;
    color:var(--ink-soft);
    cursor:pointer;
    padding:6px 0;
    position:relative;
  }
  .navbtn.active{ color:var(--ink); font-weight:700; }
  .navbtn .icon{ font-size:18px; }
  .badge{
    position:absolute;
    top:0; right:22%;
    background:var(--coral);
    color:white;
    font-size:9px;
    font-family:'JetBrains Mono',monospace;
    border-radius:999px;
    padding:1px 5px;
  }

  .empty{
    text-align:center;
    padding:30px 10px;
    color:var(--ink-soft);
    font-size:13px;
  }

  .toast{
    position:absolute;
    top:70px; left:50%; transform:translateX(-50%);
    background:var(--ink);
    color:white;
    font-size:12.5px;
    padding:10px 16px;
    border-radius:12px;
    opacity:0;
    pointer-events:none;
    transition:opacity .25s, transform .25s;
    z-index:20;
    white-space:nowrap;
    font-family:'Inter',sans-serif;
  }
  .toast.show{
    opacity:1;
    transform:translateX(-50%) translateY(6px);
  }
</style>
</head>
<body>

<div class="stage">
  <div class="intro">
    <span class="tag">CLICKABLE PROTOTYPE</span>
    <h1>Quest Board</h1>
    <p>A family chore app where every task is a quest, points are "sparks," and sparks unlock real prizes.</p>
    <p><b>Try it:</b> tap a quest's checkbox as the kid. Switch to Parent mode (top right) to approve it and watch the spark balance grow. Then redeem a reward.</p>
  </div>

  <div class="phone">
    <div class="screen">
      <div class="notch"></div>
      <div class="toast" id="toast"></div>

      <div class="topbar">
        <div class="who">
          <div class="avatar" id="avatarLetter">M</div>
          <div>
            <div class="who-name" id="whoName">Maya</div>
            <div class="who-role" id="whoRole">Kid mode</div>
          </div>
        </div>
        <div class="mode-toggle">
          <button id="btnKid" class="active" onclick="setMode('kid')">KID</button>
          <button id="btnParent" onclick="setMode('parent')">PARENT</button>
        </div>
      </div>

      <div class="content" id="content"></div>

      <div class="navbar">
        <button class="navbtn active" id="navHome" onclick="setTab('home')">
          <span class="icon">🏠</span>Home
        </button>
        <button class="navbtn" id="navQuests" onclick="setTab('quests')">
          <span class="icon">🗺️</span>Quests
          <span class="badge" id="questBadge" style="display:none;">0</span>
        </button>
        <button class="navbtn" id="navRewards" onclick="setTab('rewards')">
          <span class="icon">🎁</span>Rewards
        </button>
      </div>
    </div>
  </div>
</div>

<script>
// ---------- State ----------
let mode = 'kid'; // 'kid' | 'parent'
let tab = 'home';

let sparks = 65;
const goal = 120;

let quests = [
  {id:1, title:'Make your bed', meta:'Daily · Bedroom', points:10, status:'open'},
  {id:2, title:'Feed the dog', meta:'Daily · Kitchen', points:10, status:'open'},
  {id:3, title:'Unload dishwasher', meta:'Daily · Kitchen', points:15, status:'pending'},
  {id:4, title:'Take out recycling', meta:'Weekly · Garage', points:20, status:'open'},
  {id:5, title:'Vacuum living room', meta:'Weekly · Living room', points:25, status:'approved'},
];

let rewards = [
  {id:1, emoji:'🍿', title:'Movie night pick', cost:30},
  {id:2, emoji:'📱', title:'30 min extra screen time', cost:40},
  {id:3, emoji:'🍦', title:'Ice cream trip', cost:60},
  {id:4, emoji:'🎮', title:'New video game', cost:150},
];

// ---------- Helpers ----------
function showToast(msg){
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(()=> t.classList.remove('show'), 1800);
}

function setMode(m){
  mode = m;
  document.getElementById('btnKid').classList.toggle('active', m==='kid');
  document.getElementById('btnParent').classList.toggle('active', m==='parent');
  document.getElementById('whoName').textContent = m==='kid' ? 'Maya' : 'Parent view';
  document.getElementById('whoRole').textContent = m==='kid' ? 'Kid mode' : 'Approving & managing';
  document.getElementById('avatarLetter').textContent = m==='kid' ? 'M' : 'P';
  render();
}

function setTab(t){
  tab = t;
  ['navHome','navQuests','navRewards'].forEach(id=>document.getElementById(id).classList.remove('active'));
  document.getElementById('nav'+t.charAt(0).toUpperCase()+t.slice(1)).classList.add('active');
  render();
}

function completeQuest(id){
  const q = quests.find(q=>q.id===id);
  if(!q || q.status!=='open') return;
  q.status = 'pending';
  showToast('Sent to parent for approval ✋');
  render();
}

function approveQuest(id){
  const q = quests.find(q=>q.id===id);
  if(!q) return;
  q.status = 'approved';
  sparks += q.points;
  showToast(`+${q.points} sparks approved ⚡`);
  render();
}

function rejectQuest(id){
  const q = quests.find(q=>q.id===id);
  if(!q) return;
  q.status = 'open';
  showToast('Sent back — needs redoing');
  render();
}

function redeem(id){
  const r = rewards.find(r=>r.id===id);
  if(!r || sparks < r.cost) return;
  sparks -= r.cost;
  showToast(`Redeemed: ${r.title} 🎉`);
  render();
}

// ---------- Render ----------
function questRow(q){
  let checkHtml = '';
  if(mode === 'kid'){
    if(q.status === 'open'){
      checkHtml = `<div class="quest-check" onclick="completeQuest(${q.id})"></div>`;
    } else if(q.status === 'pending'){
      checkHtml = `<div class="quest-check pending">…</div>`;
    } else {
      checkHtml = `<div class="quest-check checked">✓</div>`;
    }
  } else {
    checkHtml = q.status === 'approved'
      ? `<div class="quest-check checked">✓</div>`
      : `<div class="quest-check" style="border-color:var(--line);"></div>`;
  }

  let rightHtml = `<div class="quest-points">+${q.points}</div>`;
  if(mode==='parent' && q.status==='pending'){
    rightHtml = `<div><button class="approve-btn" onclick="approveQuest(${q.id})">Approve</button><button class="reject-btn" onclick="rejectQuest(${q.id})">Redo</button></div>`;
  }

  return `
    <div class="quest ${q.status==='approved' ? 'done':''}">
      ${checkHtml}
      <div class="quest-body">
        <div class="quest-title">${q.title}</div>
        <div class="quest-meta">${q.meta}${q.status==='pending' ? ' · Waiting for approval' : ''}</div>
      </div>
      ${rightHtml}
    </div>`;
}

function render(){
  const pendingCount = quests.filter(q=>q.status==='pending').length;
  const badge = document.getElementById('questBadge');
  if(mode==='parent' && pendingCount>0){
    badge.style.display='inline-block';
    badge.textContent = pendingCount;
  } else {
    badge.style.display='none';
  }

  const content = document.getElementById('content');
  const pct = Math.min(100, Math.round((sparks/goal)*100));

  if(tab === 'home'){
    const todays = quests.filter(q=> q.status !== 'approved').slice(0,4);
    content.innerHTML = `
      <div class="balance-card">
        <div class="label">SPARK BALANCE</div>
        <div class="amount">${sparks} <span class="unit">⚡ sparks</span></div>
        <div class="trail">
          <div class="trail-track"><div class="trail-fill" style="width:${pct}%"></div></div>
        </div>
        <div class="trail-goal">${goal - sparks > 0 ? `<b>${goal-sparks} sparks</b> to Ice cream trip 🍦` : `Goal reached — go redeem! 🎉`}</div>
      </div>

      <div class="section-title">Today's quests <span class="count">${todays.length}</span></div>
      ${todays.length ? todays.map(questRow).join('') : '<div class="empty">All quests done for today ✨</div>'}
    `;
  }

  if(tab === 'quests'){
    content.innerHTML = `
      <div class="section-title">All quests <span class="count">${quests.length}</span></div>
      ${quests.map(questRow).join('')}
    `;
    if(mode==='parent'){
      content.innerHTML += `<button class="add-fab" onclick="showToast('Opens quest builder →')" style="position:static;margin-top:14px;border-radius:14px;width:100%;font-size:13px;font-weight:600;">+ New quest</button>`;
    }
  }

  if(tab === 'rewards'){
    content.innerHTML = `
      <div class="section-title">Reward store <span class="count">${rewards.length}</span></div>
      <div class="rewards-grid">
        ${rewards.map(r => `
          <div class="reward">
            <div class="reward-emoji">${r.emoji}</div>
            <div class="reward-title">${r.title}</div>
            <div class="reward-cost">${r.cost} ⚡</div>
            <button class="redeem-btn" ${sparks < r.cost ? 'disabled' : ''} onclick="redeem(${r.id})">
              ${sparks < r.cost ? `Need ${r.cost - sparks} more` : 'Redeem'}
            </button>
          </div>
        `).join('')}
      </div>
      ${mode==='parent' ? `<button class="add-fab" onclick="showToast('Opens prize builder →')" style="position:static;margin-top:14px;border-radius:14px;width:100%;font-size:13px;font-weight:600;">+ New reward</button>` : ''}
    `;
  }
}

render();
</script>
</body>
</html>

```
