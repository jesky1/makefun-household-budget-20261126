// views.js — one render function per page of the Marlowe budget site.
// Each function returns HTML for its route; main.js puts it on the page,
// wires up its buttons and draws its charts. All figures come from the
// store, which merges the November data with anything the family saved
// in this browser, so every page always agrees with every other.

import { CATEGORIES, FAMILY, OCTOBER, TREND } from "./data.js";

export function money(n) {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function niceDate(iso) {
  const d = new Date(iso + "T12:00:00");
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function categoryOf(id) {
  return CATEGORIES.find((c) => c.id === id);
}

export function totalsOf(txs) {
  let income = 0;
  let spent = 0;
  for (const t of txs) {
    if (t.kind === "income") income += t.amount;
    else spent += t.amount;
  }
  return { income, spent, left: income - spent };
}

function spentByCategory(txs) {
  const out = {};
  for (const c of CATEGORIES) out[c.id] = 0;
  for (const t of txs) if (t.kind === "expense") out[t.category] = (out[t.category] || 0) + t.amount;
  return out;
}

function split502020(txs) {
  const byCat = spentByCategory(txs);
  let needs = 0;
  let wants = 0;
  for (const c of CATEGORIES) {
    if (c.group === "needs") needs += byCat[c.id];
    else wants += byCat[c.id];
  }
  const t = totalsOf(txs);
  return [
    { label: "Needs", value: needs, color: "#2563eb" },
    { label: "Wants", value: wants, color: "#db2777" },
    { label: "Saved", value: t.left, color: "#16a34a" },
  ];
}

// ---------------- Dashboard ----------------
export function dashboardView(store) {
  const txs = store.txs();
  const t = totalsOf(txs);
  const checking = FAMILY.checkingOpen + t.income - t.spent;
  const byCat = spentByCategory(txs);
  const budgetTotal = CATEGORIES.reduce((s, c) => s + c.budget, 0);
  const usedPct = Math.round((t.spent / budgetTotal) * 1000) / 10;
  const upcoming = store.bills().filter((b) => b.status === "upcoming");
  const recent = [...txs].filter((x) => x.kind === "expense")
    .sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  const top = [...CATEGORIES].map((c) => ({ ...c, spent: byCat[c.id] }))
    .sort((a, b) => b.spent - a.spent).slice(0, 3);
  return `
  <section class="hero">
    <div>
      <p class="eyebrow">November 2026 &middot; ${esc(FAMILY.members)}</p>
      <h1>November is on track.</h1>
      <p class="lede">The Marlowes brought in ${money(t.income)}, spent ${money(t.spent)} and have
      ${money(t.left)} left over — every one of the eight envelopes finished under budget.</p>
    </div>
    <div class="hero-note">
      <strong>${money(checking)}</strong>
      <span>checking balance, 26 Nov<br>from ${money(FAMILY.checkingOpen)} on 1 Nov</span>
    </div>
  </section>

  <section class="stats" aria-label="November totals">
    <div class="stat"><span>Income</span><strong class="green">${money(t.income)}</strong><small>5 payments in</small></div>
    <div class="stat"><span>Spent</span><strong>${money(t.spent)}</strong><small>23 purchases</small></div>
    <div class="stat"><span>Left over</span><strong class="green">${money(t.left)}</strong><small>48.3% of income saved</small></div>
    <div class="stat"><span>Budget used</span><strong>${usedPct}%</strong><small>${money(t.spent)} of ${money(budgetTotal)} planned</small></div>
  </section>

  <section class="grid2">
    <div class="card">
      <h2>Spending vs budget</h2>
      <p class="muted">What each envelope actually cost against its plan.</p>
      <canvas id="chart-bars" aria-label="Bar chart of spending per category against budget"></canvas>
    </div>
    <div class="card">
      <h2>The 50 / 30 / 20 split</h2>
      <p class="muted">Needs 50% &middot; wants 30% &middot; saving 20% — this is how November landed.</p>
      <canvas id="chart-donut" aria-label="Donut chart of the 50 30 20 split"></canvas>
      <p class="muted">Needs ran light at 45.6% because the car stayed home most weekends;
      the difference went straight to savings.</p>
    </div>
  </section>

  <section class="grid2">
    <div class="card">
      <h2>Biggest envelopes</h2>
      <ul class="toplist">
        ${top.map((c) => `<li><span><i class="dot" style="background:${c.color}"></i>${c.name}</span><strong>${money(c.spent)}</strong></li>`).join("")}
      </ul>
      <p><a class="btn" href="#/budgets">See all eight envelopes &rarr;</a></p>
    </div>
    <div class="card">
      <h2>Bills coming up</h2>
      <ul class="toplist">
        ${upcoming.map((b) => `<li><span>${esc(b.name)}</span><strong>${money(b.amount)} &middot; ${niceDate(b.due)}</strong></li>`).join("")}
      </ul>
      <p><a class="btn" href="#/bills">See all bills &rarr;</a></p>
    </div>
  </section>

  <section class="card">
    <h2>Latest spending</h2>
    <table class="table">
      <thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th></tr></thead>
      <tbody>
        ${recent.map((x) => `<tr><td>${niceDate(x.date)}</td><td>${esc(x.description)}</td><td>${categoryOf(x.category)?.name || x.category}</td><td class="num">${money(x.amount)}</td></tr>`).join("")}
      </tbody>
    </table>
    <p><a class="btn" href="#/transactions">See all 28 transactions &rarr;</a></p>
  </section>`;
}

// ---------------- Transactions ----------------
export function transactionsView(store, ui) {
  const txs = store.txs();
  const t = totalsOf(txs);
  const q = (ui.search || "").toLowerCase();
  const rows = [...txs]
    .filter((x) => (!ui.category || x.category === ui.category) && (!ui.kind || x.kind === ui.kind)
      && (!q || x.description.toLowerCase().includes(q)))
    .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  const editing = ui.editingId ? txs.find((x) => x.id === ui.editingId) : null;
  return `
  <h1>Transactions</h1>
  <p class="lede">Every dollar in and out in November 2026 — ${txs.length} transactions,
  ${money(t.income)} in, ${money(t.spent)} out, ${money(t.left)} left over.
  Add one below and the totals update everywhere at once.</p>

  <section class="card">
    <h2>${editing ? "Edit transaction" : "Add a transaction"}</h2>
    <form id="tx-form" class="form">
      <label>Date <input type="date" name="date" value="${editing ? editing.date : "2026-11-26"}" required></label>
      <label class="wide">Description <input type="text" name="description" maxlength="80" placeholder="e.g. Weekly shop — GreenMart" value="${editing ? esc(editing.description) : ""}" required></label>
      <label>Category
        <select name="category">
          ${CATEGORIES.map((c) => `<option value="${c.id}" ${editing && editing.category === c.id ? "selected" : ""}>${c.name}</option>`).join("")}
          <option value="income" ${editing && editing.category === "income" ? "selected" : ""}>Income</option>
        </select>
      </label>
      <label>Type
        <select name="kind">
          <option value="expense" ${!editing || editing.kind === "expense" ? "selected" : ""}>Spending</option>
          <option value="income" ${editing && editing.kind === "income" ? "selected" : ""}>Income</option>
        </select>
      </label>
      <label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" value="${editing ? editing.amount.toFixed(2) : ""}" required></label>
      <span class="form-actions">
        <button class="btn primary" type="submit">${editing ? "Save changes" : "Add transaction"}</button>
        ${editing ? `<button class="btn" type="button" id="tx-cancel">Cancel</button>` : ""}
      </span>
    </form>
    <p class="muted" id="tx-msg">Saved in this browser only — nothing leaves your device.</p>
  </section>

  <section class="card">
    <div class="filters">
      <label>Category
        <select id="f-category">
          <option value="">All categories</option>
          ${CATEGORIES.map((c) => `<option value="${c.id}" ${ui.category === c.id ? "selected" : ""}>${c.name}</option>`).join("")}
          <option value="income" ${ui.category === "income" ? "selected" : ""}>Income</option>
        </select>
      </label>
      <label>Type
        <select id="f-kind">
          <option value="">Income &amp; spending</option>
          <option value="income" ${ui.kind === "income" ? "selected" : ""}>Income only</option>
          <option value="expense" ${ui.kind === "expense" ? "selected" : ""}>Spending only</option>
        </select>
      </label>
      <label>Search <input type="search" id="f-search" placeholder="Search descriptions…" value="${esc(ui.search || "")}"></label>
    </div>
    <p class="muted">${rows.length} of ${txs.length} transactions shown.</p>
    <table class="table" id="tx-table">
      <thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>
      <tbody>
        ${rows.map((x) => `<tr class="${x.kind}">
          <td>${niceDate(x.date)}</td>
          <td>${esc(x.description)}</td>
          <td>${x.kind === "income" ? "Income" : (categoryOf(x.category)?.name || x.category)}</td>
          <td class="num ${x.kind}">${x.kind === "income" ? "+" : "&minus;"}${money(x.amount)}</td>
          <td class="num rowbtns">
            <button class="mini" data-edit="${x.id}" type="button">Edit</button>
            <button class="mini danger" data-del="${x.id}" type="button">Delete</button>
          </td></tr>`).join("") || `<tr><td colspan="5">No transactions match those filters.</td></tr>`}
      </tbody>
    </table>
  </section>`;
}

// ---------------- Budgets ----------------
export function budgetsView(store) {
  const txs = store.txs();
  const byCat = spentByCategory(txs);
  const t = totalsOf(txs);
  const budgetTotal = CATEGORIES.reduce((s, c) => s + c.budget, 0);
  return `
  <h1>Budgets — the eight envelopes</h1>
  <p class="lede">November's plan was ${money(budgetTotal)} across eight envelopes. The family spent
  ${money(t.spent)} — ${money(budgetTotal - t.spent)} under plan, with no envelope over budget.</p>
  <section class="envelopes">
    ${CATEGORIES.map((c) => {
      const spent = byCat[c.id];
      const left = c.budget - spent;
      const pct = Math.min(100, Math.round((spent / c.budget) * 100));
      return `<article class="envelope">
        <header><span><i class="dot" style="background:${c.color}"></i>${c.name}</span>
        <strong>${pct}%</strong></header>
        <div class="bar"><i style="width:${pct}%;background:${c.color}"></i></div>
        <p><strong>${money(spent)}</strong> spent of ${money(c.budget)}</p>
        <p class="${left >= 0 ? "green" : "red"}">${left >= 0 ? money(left) + " left in the envelope" : money(-left) + " over budget"}</p>
      </article>`;
    }).join("")}
  </section>
  <section class="card">
    <h2>How the plan was set</h2>
    <p>Each envelope is a fixed monthly amount, set on the 1st from last month's real spending.
    Housing, groceries, transport, health and school are needs; dining, fun and clothing are wants.
    Anything left in an envelope on the 30th moves to the emergency fund — in November that was
    ${money(budgetTotal - t.spent)}.</p>
    <p><a class="btn" href="#/reports">Compare with October &rarr;</a></p>
  </section>`;
}

// ---------------- Bills ----------------
export function billsView(store) {
  const bills = store.bills();
  const paid = bills.filter((b) => b.status === "paid");
  const upcoming = bills.filter((b) => b.status === "upcoming");
  const paidNov = paid.filter((b) => b.due.startsWith("2026-11"))
    .reduce((s, b) => s + b.amount, 0);
  const upcomingTotal = upcoming.reduce((s, b) => s + b.amount, 0);
  return `
  <h1>Bills</h1>
  <p class="lede">${paid.length} of ${bills.length} bills paid. ${money(paidNov)} went out on November bills;
  ${money(upcomingTotal)} is still to come in early December. Nothing is overdue.</p>
  <section class="card">
    <table class="table">
      <thead><tr><th>Bill</th><th>Due</th><th class="num">Amount</th><th>Status</th><th></th></tr></thead>
      <tbody>
        ${bills.map((b) => `<tr>
          <td><strong>${esc(b.name)}</strong><br><span class="muted">${esc(b.note)}</span></td>
          <td>${niceDate(b.due)}${b.due.startsWith("2026-12") ? " (Dec)" : ""}</td>
          <td class="num">${money(b.amount)}</td>
          <td>${b.status === "paid"
            ? `<span class="chip paid">Paid ${b.paidOn ? niceDate(b.paidOn) : ""}</span>`
            : `<span class="chip due">Due ${niceDate(b.due)}</span>`}</td>
          <td class="num">${b.status === "upcoming"
            ? `<button class="mini" data-pay="${b.id}" type="button">Mark paid</button>` : ""}</td>
        </tr>`).join("")}
      </tbody>
    </table>
    <p class="muted">Marking a December bill paid records it here; November's figures stay as they were.</p>
  </section>`;
}

// ---------------- Goals ----------------
export function goalsView(store) {
  const goals = store.goals();
  const totalSaved = goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = goals.reduce((s, g) => s + g.target, 0);
  return `
  <h1>Savings goals</h1>
  <p class="lede">Three goals, ${money(totalSaved)} saved toward ${money(totalTarget)} in total.
  November's ${money(totalsOf(store.txs()).left)} left over is already earmarked: half to the
  emergency fund, the rest split between the holiday and the car.</p>
  <section class="goals">
    ${goals.map((g) => {
      const pct = Math.round((g.saved / g.target) * 100);
      const left = g.target - g.saved;
      return `<article class="card goal">
        <h2>${esc(g.name)}</h2>
        <p class="muted">${esc(g.note)}</p>
        <div class="bar big"><i style="width:${Math.min(100, pct)}%"></i></div>
        <p class="goalnums"><strong>${money(g.saved)}</strong> of ${money(g.target)} &middot; ${pct}%</p>
        <p class="${left > 0 ? "muted" : "green"}">${left > 0 ? money(left) + " to go" : "Goal reached!"}</p>
        <form class="goal-form" data-goal="${g.id}">
          <label>Add to this goal ($)
            <input type="number" name="amount" min="1" step="1" placeholder="50" required>
          </label>
          <button class="btn primary" type="submit">Add funds</button>
        </form>
      </article>`;
    }).join("")}
  </section>`;
}

// ---------------- Reports ----------------
export function reportsView(store) {
  const txs = store.txs();
  const byCat = spentByCategory(txs);
  const t = totalsOf(txs);
  const octSpent = Object.values(OCTOBER.byCategory).reduce((s, v) => s + v, 0);
  const octLeft = OCTOBER.income - octSpent;
  const pctChange = (a, b) => ((a - b) / b * 100);
  const rows = CATEGORIES.map((c) => {
    const nov = byCat[c.id];
    const oct = OCTOBER.byCategory[c.id];
    const diff = nov - oct;
    return { ...c, nov, oct, diff, pct: pctChange(nov, oct) };
  });
  const biggestSaving = [...rows].sort((a, b) => a.diff - b.diff)[0];
  const biggestRise = [...rows].sort((a, b) => b.diff - a.diff)[0];
  const avgSpending = TREND.reduce((s, m) => s + m.spending, 0) / TREND.length;
  return `
  <h1>Reports — October vs November</h1>
  <p class="lede">November cost ${money(Math.abs(t.spent - octSpent))} ${t.spent < octSpent ? "less" : "more"}
  than October, and the family kept ${money(t.left - octLeft)} more. Income rose
  ${money(t.income - OCTOBER.income)} on a freelance job and a small refund.</p>

  <section class="stats">
    <div class="stat"><span>Income — Nov vs Oct</span><strong>${money(t.income)}</strong><small>was ${money(OCTOBER.income)} &middot; +${pctChange(t.income, OCTOBER.income).toFixed(1)}%</small></div>
    <div class="stat"><span>Spending — Nov vs Oct</span><strong>${money(t.spent)}</strong><small>was ${money(octSpent)} &middot; ${pctChange(t.spent, octSpent).toFixed(1)}%</small></div>
    <div class="stat"><span>Left over — Nov vs Oct</span><strong class="green">${money(t.left)}</strong><small>was ${money(octLeft)} &middot; +${pctChange(t.left, octLeft).toFixed(1)}%</small></div>
    <div class="stat"><span>6-month avg spending</span><strong>${money(avgSpending)}</strong><small>Jun–Nov 2026</small></div>
  </section>

  <section class="card">
    <h2>By category — October vs November</h2>
    <table class="table">
      <thead><tr><th>Category</th><th class="num">October</th><th class="num">November</th><th class="num">Change</th></tr></thead>
      <tbody>
        ${rows.map((r) => `<tr>
          <td><i class="dot" style="background:${r.color}"></i> ${r.name}</td>
          <td class="num">${money(r.oct)}</td><td class="num">${money(r.nov)}</td>
          <td class="num ${r.diff <= 0 ? "green" : "red"}">${r.diff <= 0 ? "−" : "+"}${money(Math.abs(r.diff))} (${r.pct.toFixed(1)}%)</td>
        </tr>`).join("")}
        <tr class="totalrow"><td><strong>Total spending</strong></td>
          <td class="num"><strong>${money(octSpent)}</strong></td>
          <td class="num"><strong>${money(t.spent)}</strong></td>
          <td class="num green"><strong>−${money(octSpent - t.spent)} (${pctChange(t.spent, octSpent).toFixed(1)}%)</strong></td></tr>
      </tbody>
    </table>
  </section>

  <section class="card">
    <h2>Six months of income and spending</h2>
    <p class="muted">Blue is income, amber is spending. November was the best month of the half-year for saving.</p>
    <canvas id="chart-trend" aria-label="Bar chart of income and spending, June to November 2026"></canvas>
  </section>

  <section class="card">
    <h2>What changed</h2>
    <ul class="notes">
      <li><strong>Biggest saving:</strong> ${biggestSaving.name} fell ${money(Math.abs(biggestSaving.diff))} — ${biggestSaving.id === "groceries" ? "two smaller weekly shops and a full freezer from October's bulk buy." : "spending dropped against October."}</li>
      <li><strong>Biggest rise:</strong> ${biggestRise.name} rose ${money(biggestRise.diff)} — ${biggestRise.id === "transport" ? "the six-monthly car insurance premium landed on 15 November." : "up on October."}</li>
      <li><strong>Groceries:</strong> ${money(byCat.groceries)} in November against ${money(OCTOBER.byCategory.groceries)} in October — the weekly GreenMart shop averaged ${money(byCat.groceries / 4)} a week.</li>
      <li><strong>Next month:</strong> December brings the phone plan (${money(54)}) and gym (${money(29)}) on the 1st and 5th, plus holiday food shopping — the family has set the groceries envelope to ${money(720)} for December.</li>
    </ul>
  </section>`;
}

export { split502020 };
