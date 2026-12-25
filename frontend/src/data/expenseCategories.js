export const expenseCategories = [
  "Food & Dining",
  "Transport",
  "Housing",
  "Utilities",
  "Health",
  "Shopping",
  "Education",
  "Entertainment",
  "Travel",
  "Other"
];

export const incomeCategories = [
  "Salary",
  "Freelance",
  "Investment",
  "Gift",
  "Other"
];

export const allTransactionCategories = [...new Set([
  ...expenseCategories,
  ...incomeCategories
])];
