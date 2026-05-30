const Transaction = require("../models/Transaction");
const Budget = require("../models/Budget");

const getDashboardSummary = async (req, res) => {
  const transactions = await Transaction.find({ user: req.user._id }).sort({ date: -1 });
  const budgets = await Budget.find({ user: req.user._id });

  const totalIncome = transactions.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const totalExpense = transactions.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);

  const categoryMap = {};
  const monthMap = {};

  transactions.forEach((t) => {
    const d = new Date(t.date);
    const month = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;

    if (!monthMap[month]) monthMap[month] = { month, income: 0, expense: 0 };
    monthMap[month][t.type] += t.amount;

    if (t.type === "expense") {
      categoryMap[t.category] = (categoryMap[t.category] || 0) + t.amount;
    }
  });

  const categoryWiseExpense = Object.entries(categoryMap).map(([category, amount]) => ({ category, amount }));
  const monthlyTrend = Object.values(monthMap).sort((a, b) => a.month.localeCompare(b.month)).slice(-6);

  const budgetAlerts = budgets.map((budget) => {
    const spent = categoryMap[budget.category] || 0;
    const percentage = budget.amount ? Math.round((spent / budget.amount) * 100) : 0;

    return {
      category: budget.category,
      budget: budget.amount,
      spent,
      percentage,
      status: spent > budget.amount ? "exceeded" : percentage >= 80 ? "warning" : "safe"
    };
  });

  res.json({
    totalIncome,
    totalExpense,
    balance: totalIncome - totalExpense,
    categoryWiseExpense,
    monthlyTrend,
    budgetAlerts,
    recentTransactions: transactions.slice(0, 6)
  });
};

module.exports = { getDashboardSummary };