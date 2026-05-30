const rules = [
  { keywords: ["zomato", "swiggy", "restaurant", "cafe", "lunch"], category: "Food" },
  { keywords: ["uber", "ola", "metro", "bus", "fuel"], category: "Travel" },
  { keywords: ["amazon", "flipkart", "shopping"], category: "Shopping" },
  { keywords: ["rent", "house"], category: "Rent" },
  { keywords: ["electricity", "wifi", "water", "bill"], category: "Bills" },
  { keywords: ["course", "college", "book"], category: "Education" },
  { keywords: ["salary", "freelance", "stipend"], category: "Income" }
];

const categorizeTransaction = (description = "") => {
  const text = description.toLowerCase();

  for (const rule of rules) {
    if (rule.keywords.some((word) => text.includes(word))) {
      return rule.category;
    }
  }

  return "Other";
};

module.exports = categorizeTransaction;