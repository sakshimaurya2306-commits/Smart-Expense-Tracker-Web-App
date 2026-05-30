const fs = require("fs");
const csv = require("csv-parser");
const Transaction = require("../models/Transaction");
const categorizeTransaction = require("../utils/categorizeTransaction");

const importCSV = async (req, res) => {
  const rows = [];

  fs.createReadStream(req.file.path)
    .pipe(csv())
    .on("data", (data) => rows.push(data))
    .on("end", async () => {
      for (const row of rows) {
        const description = row.description || row.Description || row.memo || "CSV transaction";

        await Transaction.create({
          user: req.user._id,
          type: row.type || row.Type || "expense",
          amount: Number(row.amount || row.Amount || 0),
          category: row.category || categorizeTransaction(description),
          description,
          currency: row.currency || "INR",
          date: row.date || new Date(),
          source: "csv"
        });
      }

      fs.unlinkSync(req.file.path);
      res.json({ message: "CSV imported successfully", imported: rows.length });
    });
};

const ocrStub = async (req, res) => {
  res.json({
    message: "OCR stub completed",
    extractedText: ["Cafe Latte - 180 INR", "GST - 9 INR", "Total - 189 INR"],
    suggestedTransaction: {
      type: "expense",
      amount: 189,
      category: "Food",
      description: "Cafe receipt",
      currency: "INR"
    }
  });
};

module.exports = { importCSV, ocrStub };