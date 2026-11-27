// Marlowe Family Budget — the household's November 2026 figures.
// One source of truth: every page of the site reads these numbers, so the
// dashboard, the transaction list, the envelopes, the bills and the reports
// can never disagree with each other.
//
// The Marlowe family is fictional. Daniel and Priya Marlowe, two children
// (Maya, 9, and Leo, 6), one house, one car, one checking account.
// All amounts are US dollars. November 2026 has 30 days.

export const FAMILY = {
  name: "The Marlowe Family",
  members: "Daniel & Priya Marlowe, Maya (9) and Leo (6)",
  month: "November 2026",
  currency: "USD",
  checkingOpen: 1284.30, // checking balance on 1 November 2026
};

export const CATEGORIES = [
  { id: "housing", name: "Housing", group: "needs", color: "#2563eb", budget: 1860 },
  { id: "groceries", name: "Groceries", group: "needs", color: "#16a34a", budget: 680 },
  { id: "transport", name: "Transport", group: "needs", color: "#0891b2", budget: 340 },
  { id: "dining", name: "Dining out", group: "wants", color: "#ea580c", budget: 160 },
  { id: "fun", name: "Fun & outings", group: "wants", color: "#db2777", budget: 200 },
  { id: "health", name: "Health", group: "needs", color: "#7c3aed", budget: 120 },
  { id: "kids", name: "Kids & school", group: "needs", color: "#ca8a04", budget: 180 },
  { id: "clothing", name: "Clothing", group: "wants", color: "#475569", budget: 150 },
];

// 28 transactions: 5 income + 23 spending. The sums are checked by
// tests: income $6,751.15, spending $3,490.99, left over $3,260.16.
export const TRANSACTIONS = [
  { id: "t01", date: "2026-11-01", description: "Salary — Daniel Marlowe", category: "income", amount: 3850.00, kind: "income" },
  { id: "t02", date: "2026-11-01", description: "Salary — Priya Marlowe", category: "income", amount: 2400.00, kind: "income" },
  { id: "t03", date: "2026-11-01", description: "Rent — Maple Court apartment", category: "housing", amount: 1650.00, kind: "expense" },
  { id: "t04", date: "2026-11-02", description: "Monthly bus pass — Priya", category: "transport", amount: 85.00, kind: "expense" },
  { id: "t05", date: "2026-11-03", description: "Internet — Northlight Broadband", category: "housing", amount: 65.00, kind: "expense" },
  { id: "t06", date: "2026-11-03", description: "School lunches — Maya & Leo", category: "kids", amount: 64.00, kind: "expense" },
  { id: "t07", date: "2026-11-04", description: "Weekly shop — GreenMart", category: "groceries", amount: 212.35, kind: "expense" },
  { id: "t08", date: "2026-11-05", description: "Streaming — RiverView monthly", category: "fun", amount: 15.99, kind: "expense" },
  { id: "t09", date: "2026-11-06", description: "Fuel — Shell on Route 9", category: "transport", amount: 48.20, kind: "expense" },
  { id: "t10", date: "2026-11-07", description: "Dinner — Rosa's Trattoria", category: "dining", amount: 46.80, kind: "expense" },
  { id: "t11", date: "2026-11-08", description: "Electricity — City Power", category: "housing", amount: 96.40, kind: "expense" },
  { id: "t12", date: "2026-11-09", description: "Pharmacy — cold medicine", category: "health", amount: 28.60, kind: "expense" },
  { id: "t13", date: "2026-11-10", description: "Swimming lessons — Maya & Leo", category: "kids", amount: 90.00, kind: "expense" },
  { id: "t14", date: "2026-11-11", description: "Weekly shop — GreenMart", category: "groceries", amount: 186.90, kind: "expense" },
  { id: "t15", date: "2026-11-12", description: "Water — City Water", category: "housing", amount: 42.15, kind: "expense" },
  { id: "t16", date: "2026-11-14", description: "Freelance illustration — Priya", category: "income", amount: 420.00, kind: "income" },
  { id: "t17", date: "2026-11-15", description: "Car insurance — Harbor Mutual", category: "transport", amount: 132.00, kind: "expense" },
  { id: "t18", date: "2026-11-16", description: "Movie night — Regal Cinema", category: "fun", amount: 34.00, kind: "expense" },
  { id: "t19", date: "2026-11-17", description: "Kids' shoes — Leo", category: "clothing", amount: 58.00, kind: "expense" },
  { id: "t20", date: "2026-11-18", description: "Weekly shop — GreenMart", category: "groceries", amount: 154.20, kind: "expense" },
  { id: "t21", date: "2026-11-19", description: "Dentist copay — Daniel", category: "health", amount: 75.00, kind: "expense" },
  { id: "t22", date: "2026-11-20", description: "Refund — returned jacket", category: "income", amount: 62.40, kind: "income" },
  { id: "t23", date: "2026-11-20", description: "Fuel — Shell on Route 9", category: "transport", amount: 52.75, kind: "expense" },
  { id: "t24", date: "2026-11-21", description: "Winter jacket — Priya", category: "clothing", amount: 74.95, kind: "expense" },
  { id: "t25", date: "2026-11-22", description: "Lunch — Bluebird Cafe", category: "dining", amount: 52.25, kind: "expense" },
  { id: "t26", date: "2026-11-23", description: "Day trip — Pine Lake picnic", category: "fun", amount: 128.00, kind: "expense" },
  { id: "t27", date: "2026-11-25", description: "Weekly shop — GreenMart", category: "groceries", amount: 98.45, kind: "expense" },
  { id: "t28", date: "2026-11-28", description: "Interest — savings account", category: "income", amount: 18.75, kind: "income" },
];

// Bills: the six November bills are the same payments already listed as
// transactions above; the two December bills are still to come.
export const BILLS = [
  { id: "b1", name: "Rent — Maple Court", amount: 1650.00, due: "2026-11-01", status: "paid", paidOn: "2026-11-01", note: "Paid on the 1st, as every month." },
  { id: "b2", name: "Internet — Northlight Broadband", amount: 65.00, due: "2026-11-03", status: "paid", paidOn: "2026-11-03", note: "Autopay." },
  { id: "b3", name: "Streaming — RiverView", amount: 15.99, due: "2026-11-05", status: "paid", paidOn: "2026-11-05", note: "Autopay." },
  { id: "b4", name: "Electricity — City Power", amount: 96.40, due: "2026-11-08", status: "paid", paidOn: "2026-11-08", note: "Meter reading 1,204 kWh." },
  { id: "b5", name: "Water — City Water", amount: 42.15, due: "2026-11-12", status: "paid", paidOn: "2026-11-12", note: "Meter reading 9,800 gal." },
  { id: "b6", name: "Car insurance — Harbor Mutual", amount: 132.00, due: "2026-11-15", status: "paid", paidOn: "2026-11-15", note: "Monthly premium, policy H-4418." },
  { id: "b7", name: "Phone plan — Northlight Mobile", amount: 54.00, due: "2026-12-01", status: "upcoming", paidOn: null, note: "Two lines, unlimited data." },
  { id: "b8", name: "Gym — Riverside Fitness", amount: 29.00, due: "2026-12-05", status: "upcoming", paidOn: null, note: "Family membership." },
];

// Savings goals: cumulative balances, built up over months, not November only.
export const GOALS = [
  { id: "g1", name: "Emergency fund", target: 10000, saved: 8400, note: "Six months of essential bills, kept in a separate savings account." },
  { id: "g2", name: "Family holiday — Lake Tahoe", target: 3000, saved: 1950, note: "Cabin, fuel and food for a week in July 2027." },
  { id: "g3", name: "New car fund", target: 12000, saved: 4250, note: "Replacing the 2014 sedan before it turns 13." },
];

// October 2026, for the month-to-month comparison on the Reports page.
// October income: Daniel $3,850 + Priya $2,400 + freelance $310 + interest $20.
export const OCTOBER = {
  income: 6580.00,
  byCategory: {
    housing: 1849.20, groceries: 702.15, transport: 298.40, dining: 142.60,
    fun: 231.80, health: 88.25, kids: 176.50, clothing: 96.75,
  },
};

// Six-month trend, June–November 2026 (spending = all expenses that month).
export const TREND = [
  { month: "Jun", income: 6540.00, spending: 3412.80 },
  { month: "Jul", income: 6610.50, spending: 3588.10 },
  { month: "Aug", income: 6480.25, spending: 3301.45 },
  { month: "Sep", income: 6720.00, spending: 3472.90 },
  { month: "Oct", income: 6580.00, spending: 3585.65 },
  { month: "Nov", income: 6751.15, spending: 3490.99 },
];
