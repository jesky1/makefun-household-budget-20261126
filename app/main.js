// main.js — router, household store and page wiring for Marlowe Family Budget.
// The site is one page with hash routes: #/ (dashboard), #/transactions,
// #/budgets, #/bills, #/goals, #/reports. Every link in the header is a
// hash link, so each section is one click away and the back button works.

import { BILLS, CATEGORIES, GOALS, TRANSACTIONS, TREND } from "./data.js";
import { drawBudgetBars, drawDonut, drawTrend } from "./charts.js";
import {
  budgetsView, billsView, dashboardView, goalsView, money,
  reportsView, split502020, totalsOf, transactionsView,
} from "./views.js";

const KEY = "marlowe-budget-v1";

// ---- store: November data plus anything saved in this browser ----
function loadSaved() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "{}");
  } catch {
    return {};
  }
}
function saveSaved(patch) {
  const cur = loadSaved();
  localStorage.setItem(KEY, JSON.stringify({ ...cur, ...patch }));
}

const store = {
  txs() {
    const s = loadSaved();
    const deleted = new Set(s.deletedTx || []);
    const edited = s.editedTx || {};
    const added = s.addedTx || [];
    const base = TRANSACTIONS.filter((t) => !deleted.has(t.id))
      .map((t) => (edited[t.id] ? { ...t, ...edited[t.id] } : t));
    return [...base, ...added];
  },
  bills() {
    const s = loadSaved();
    const paid = s.paidBills || {};
    return BILLS.map((b) => (paid[b.id] ? { ...b, status: "paid", paidOn: paid[b.id] } : b));
  },
  goals() {
    const s = loadSaved();
    const extra = s.goalFunds || {};
    return GOALS.map((g) => ({ ...g, saved: g.saved + (extra[g.id] || 0) }));
  },
  addTx(tx) {
    const s = loadSaved();
    saveSaved({ addedTx: [...(s.addedTx || []), tx] });
  },
  updateTx(id, patch) {
    const s = loadSaved();
    if (TRANSACTIONS.some((t) => t.id === id)) {
      saveSaved({ editedTx: { ...(s.editedTx || {}), [id]: patch } });
    } else {
      saveSaved({ addedTx: (s.addedTx || []).map((t) => (t.id === id ? { ...t, ...patch } : t)) });
    }
  },
  deleteTx(id) {
    const s = loadSaved();
    if (TRANSACTIONS.some((t) => t.id === id)) {
      saveSaved({ deletedTx: [...(s.deletedTx || []), id] });
    } else {
      saveSaved({ addedTx: (s.addedTx || []).filter((t) => t.id !== id) });
    }
  },
  addGoalFunds(id, amount) {
    const s = loadSaved();
    const extra = s.goalFunds || {};
    saveSaved({ goalFunds: { ...extra, [id]: (extra[id] || 0) + amount } });
  },
  markBillPaid(id) {
    const s = loadSaved();
    saveSaved({ paidBills: { ...(s.paidBills || {}), [id]: "2026-11-26" } });
  },
  resetAll() {
    localStorage.removeItem(KEY);
  },
};

// ---- routing ----
const ROUTES = {
  "": dashboardView,
  transactions: transactionsView,
  budgets: budgetsView,
  bills: billsView,
  goals: goalsView,
  reports: reportsView,
};

const ui = { category: "", kind: "", search: "", editingId: null };
let redrawTimer = null;

function route() {
  const hash = (location.hash || "#/").replace(/^#\/?/, "");
  return hash.split("/")[0];
}

function render() {
  const name = route();
  const view = ROUTES[name] || dashboardView;
  const app = document.getElementById("view");
  app.innerHTML = view(store, ui);
  document.querySelectorAll("nav a").forEach((a) => {
    const target = a.getAttribute("href").replace(/^#\/?/, "").split("/")[0];
    a.classList.toggle("active", target === name);
    if (name === "" && a.getAttribute("href") === "#/") a.classList.add("active");
  });
  wirePage(name);
  drawPageCharts(name);
  window.scrollTo(0, 0);
}

function drawPageCharts(name) {
  const txs = store.txs();
  if (name === "" || name === undefined) {
    const bars = document.getElementById("chart-bars");
    if (bars) {
      const byCat = {};
      for (const c of CATEGORIES) byCat[c.id] = 0;
      for (const t of txs) if (t.kind === "expense") byCat[t.category] += t.amount;
      drawBudgetBars(bars, CATEGORIES.map((c) => ({
        label: c.name, spent: byCat[c.id], budget: c.budget, color: c.color,
      })));
    }
    const donut = document.getElementById("chart-donut");
    if (donut) drawDonut(donut, split502020(txs), money(totalsOf(txs).left));
  }
  if (name === "reports") {
    const trend = document.getElementById("chart-trend");
    if (trend) drawTrend(trend, TREND);
  }
}

function wirePage(name) {
  if (name === "transactions") {
    const form = document.getElementById("tx-form");
    form.addEventListener("submit", (ev) => {
      ev.preventDefault();
      const fd = new FormData(form);
      const amount = Math.round(parseFloat(fd.get("amount")) * 100) / 100;
      if (!amount || amount <= 0) return;
      const data = {
        date: fd.get("date"),
        description: fd.get("description").trim(),
        category: fd.get("category"),
        kind: fd.get("kind"),
        amount,
      };
      if (ui.editingId) {
        store.updateTx(ui.editingId, data);
        ui.editingId = null;
      } else {
        store.addTx({ id: "u" + Date.now().toString(36), ...data });
      }
      form.reset();
      render();
      const msg = document.getElementById("tx-msg");
      if (msg) msg.textContent = "Saved — the totals on every page already include it.";
    });
    const cancel = document.getElementById("tx-cancel");
    if (cancel) cancel.addEventListener("click", () => { ui.editingId = null; render(); });
    document.getElementById("f-category").addEventListener("change", (ev) => { ui.category = ev.target.value; render(); });
    document.getElementById("f-kind").addEventListener("change", (ev) => { ui.kind = ev.target.value; render(); });
    document.getElementById("f-search").addEventListener("input", (ev) => {
      ui.search = ev.target.value;
      clearTimeout(redrawTimer);
      redrawTimer = setTimeout(render, 250);
    });
    document.querySelectorAll("[data-del]").forEach((b) => b.addEventListener("click", () => {
      if (window.confirm("Delete this transaction?")) {
        store.deleteTx(b.dataset.del);
        render();
      }
    }));
    document.querySelectorAll("[data-edit]").forEach((b) => b.addEventListener("click", () => {
      ui.editingId = b.dataset.edit;
      render();
      document.getElementById("tx-form")?.scrollIntoView({ behavior: "smooth" });
    }));
  }
  if (name === "bills") {
    document.querySelectorAll("[data-pay]").forEach((b) => b.addEventListener("click", () => {
      store.markBillPaid(b.dataset.pay);
      render();
    }));
  }
  if (name === "goals") {
    document.querySelectorAll(".goal-form").forEach((f) => f.addEventListener("submit", (ev) => {
      ev.preventDefault();
      const amount = Math.round(parseFloat(new FormData(f).get("amount")) * 100) / 100;
      if (!amount || amount <= 0) return;
      store.addGoalFunds(f.dataset.goal, amount);
      render();
    }));
  }
}

document.getElementById("reset-demo").addEventListener("click", () => {
  if (window.confirm("Reset all changes back to the November 2026 figures?")) {
    store.resetAll();
    ui.editingId = null;
    render();
  }
});

window.addEventListener("hashchange", render);
window.addEventListener("resize", () => {
  clearTimeout(redrawTimer);
  redrawTimer = setTimeout(() => drawPageCharts(route()), 200);
});

render();
