import { useState } from "react";
import Papa from "papaparse";
import Tesseract from "tesseract.js";
import { FileText, ScanLine, UploadCloud, Save } from "lucide-react";
import API from "../services/api";

const today = new Date().toISOString().slice(0, 10);

const exchangeRatesToINR = {
  INR: 1,
  USD: 83,
  EUR: 90,
  GBP: 105
};

function detectCurrency(text = "") {
  const lower = text.toLowerCase();

  if (text.includes("₹") || lower.includes("rs") || lower.includes("inr")) return "INR";
  if (text.includes("$") || lower.includes("usd")) return "USD";
  if (text.includes("€") || lower.includes("eur")) return "EUR";
  if (text.includes("£") || lower.includes("gbp")) return "GBP";

  return "INR";
}

function convertToINR(amount, currency) {
  const rate = exchangeRatesToINR[currency] || 1;
  return Math.round(Number(amount) * rate);
}

function cleanAmount(value) {
  if (!value) return 0;

  const cleaned = String(value)
    .replace(/,/g, "")
    .replace(/[^\d.]/g, "");

  return Number(cleaned) || 0;
}

function getAmountsFromLine(line = "") {
  return (line.match(/\d+(?:,\d{2,3})*(?:\.\d{1,2})?/g) || [])
    .map(cleanAmount)
    .filter((amount) => amount > 0 && amount < 100000);
}

function normalizeDate(value) {
  if (!value) return today;

  const monthMap = {
    jan: "01",
    feb: "02",
    mar: "03",
    apr: "04",
    may: "05",
    jun: "06",
    jul: "07",
    aug: "08",
    sep: "09",
    oct: "10",
    nov: "11",
    dec: "12"
  };

  const namedDate = value.match(/(\d{1,2})\s+([a-zA-Z]{3,})\s+(\d{4})/);
  if (namedDate) {
    const day = namedDate[1].padStart(2, "0");
    const month = monthMap[namedDate[2].slice(0, 3).toLowerCase()];
    const year = namedDate[3];

    if (month) return `${year}-${month}-${day}`;
  }

  const numericDate = value.match(/(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})/);
  if (numericDate) {
    let [, dd, mm, yyyy] = numericDate;
    if (yyyy.length === 2) yyyy = `20${yyyy}`;

    return `${yyyy}-${mm.padStart(2, "0")}-${dd.padStart(2, "0")}`;
  }

  return today;
}

function detectCategory(text = "") {
  const lower = text.toLowerCase();

  const score = {
    Travel: 0,
    Food: 0,
    Shopping: 0,
    Bills: 0,
    Education: 0,
    Health: 0,
    Rent: 0,
    Other: 0
  };

  const addScore = (category, keywords, points = 1) => {
    keywords.forEach((word) => {
      if (lower.includes(word)) {
        score[category] += points;
      }
    });
  };

  addScore(
    "Travel",
    [
      "travel agency",
      "travel receipt",
      "flight ticket",
      "flight",
      "airline",
      "airport",
      "boarding",
      "hotel booking",
      "hotel",
      "booking",
      "trip",
      "tour",
      "taxi",
      "cab",
      "uber",
      "ola",
      "metro",
      "train",
      "bus",
      "fare",
      "nights"
    ],
    3
  );

  addScore(
    "Food",
    [
      "restaurant",
      "cafe",
      "coffee",
      "food",
      "rice",
      "naan",
      "roti",
      "paneer",
      "pizza",
      "burger",
      "meal",
      "kitchen"
    ],
    2
  );

  addScore("Shopping", ["amazon", "flipkart", "mall", "store", "shopping", "purchase"], 2);
  addScore("Bills", ["electricity", "wifi", "internet", "water bill", "mobile bill", "utility"], 2);
  addScore("Education", ["course", "college", "school", "book", "tuition", "fees"], 2);
  addScore("Health", ["hospital", "medical", "pharmacy", "doctor", "clinic"], 2);
  addScore("Rent", ["rent", "apartment", "house rent"], 2);

  const bestCategory = Object.entries(score).sort((a, b) => b[1] - a[1])[0];

  return bestCategory[1] > 0 ? bestCategory[0] : "Other";
}

function extractFinalTotal(lines) {
  for (let i = lines.length - 1; i >= 0; i--) {
    const line = lines[i].toLowerCase();

    const isTotalLine =
      /\btotal\b/.test(line) &&
      !line.includes("sub-total") &&
      !line.includes("subtotal") &&
      !line.includes("cgst") &&
      !line.includes("sgst") &&
      !line.includes("gst no") &&
      !line.includes("invoice") &&
      !line.includes("item") &&
      !line.includes("price") &&
      !line.includes("qty");

    if (!isTotalLine) continue;

    const sameLineAmounts = getAmountsFromLine(lines[i]);

    if (sameLineAmounts.length > 0) {
      return sameLineAmounts[sameLineAmounts.length - 1];
    }

    const nextLineAmounts = getAmountsFromLine(lines[i + 1] || "");

    if (nextLineAmounts.length > 0) {
      return nextLineAmounts[nextLineAmounts.length - 1];
    }
  }

  return 0;
}

function extractSubtotalPlusTax(lines) {
  let subtotal = 0;
  let cgst = 0;
  let sgst = 0;
  let tax = 0;

  lines.forEach((line) => {
    const lower = line.toLowerCase();
    const amounts = getAmountsFromLine(line);
    const lastAmount = amounts[amounts.length - 1] || 0;

    if (lower.includes("sub-total") || lower.includes("subtotal")) {
      subtotal = lastAmount;
    }

    if (lower.includes("cgst")) {
      cgst = lastAmount;
    }

    if (lower.includes("sgst")) {
      sgst = lastAmount;
    }

    if (lower.includes("tax") && !lower.includes("taxi")) {
      tax = lastAmount;
    }
  });

  return subtotal + cgst + sgst + tax;
}

function extractMerchant(lines) {
  const companyLine = lines.find((line) => {
    const lower = line.toLowerCase();

    return (
      line.length > 2 &&
      line.length < 45 &&
      (
        lower.includes("ltd") ||
        lower.includes("limited") ||
        lower.includes("pvt") ||
        lower.includes("agency") ||
        lower.includes("travels") ||
        lower.includes("restaurant") ||
        lower.includes("cafe")
      )
    );
  });

  if (companyLine) return companyLine;

  return (
    lines.find((line) => {
      const lower = line.toLowerCase();

      return (
        line.length > 3 &&
        line.length < 45 &&
        !lower.includes("logo") &&
        !lower.includes("receipt") &&
        !lower.includes("bill to") &&
        !lower.includes("gst") &&
        !lower.includes("invoice") &&
        !lower.includes("date") &&
        !lower.includes("table") &&
        !lower.includes("name") &&
        !lower.includes("item") &&
        !lower.includes("description") &&
        !lower.includes("quantity") &&
        !lower.includes("price") &&
        !lower.includes("total") &&
        !lower.includes("subtotal") &&
        !lower.includes("tax") &&
        !/\d{4,}/.test(line)
      );
    }) || "Receipt transaction"
  );
}

function extractReceiptTransaction(text) {
  const lines = text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  const fullText = lines.join(" ");
  const detectedCurrency = detectCurrency(fullText);

  let originalAmount = extractFinalTotal(lines);

  if (!originalAmount) {
    originalAmount = extractSubtotalPlusTax(lines);
  }

  const amountInINR = convertToINR(originalAmount, detectedCurrency);

  const dateMatch =
    fullText.match(/\d{1,2}\s+[a-zA-Z]{3,}\s+\d{4}/) ||
    fullText.match(/\d{1,2}[/-]\d{1,2}[/-]\d{2,4}/);

  return {
    type: "expense",
    amount: amountInINR,
    category: detectCategory(fullText),
    description: extractMerchant(lines),
    currency: "INR",
    source: "ocr",
    date: normalizeDate(dateMatch?.[0] || ""),
    originalAmount,
    originalCurrency: detectedCurrency,
    conversionNote:
      detectedCurrency === "INR"
        ? `Original amount: ${originalAmount} INR`
        : `Converted ${originalAmount} ${detectedCurrency} to ${amountInINR} INR`
  };
}

function parseCsvRow(row) {
  const description =
    row.description ||
    row.Description ||
    row.memo ||
    row.Memo ||
    row.narration ||
    row.Narration ||
    row.particulars ||
    row.Particulars ||
    "Imported transaction";

  const rowText = JSON.stringify(row);
  const detectedCurrency = detectCurrency(row.currency || row.Currency || rowText);

  const debit = cleanAmount(row.debit || row.Debit || row.withdrawal || row.Withdrawal);
  const credit = cleanAmount(row.credit || row.Credit || row.deposit || row.Deposit);
  const rawAmount = row.amount || row.Amount || row["Transaction Amount"];

  const originalAmount = debit || credit || cleanAmount(rawAmount);
  const amountInINR = convertToINR(originalAmount, detectedCurrency);

  let type = "expense";

  if (credit > 0) type = "income";
  if (debit > 0) type = "expense";
  if (String(rawAmount || "").trim().startsWith("+")) type = "income";

  return {
    type,
    amount: amountInINR,
    category: row.category || row.Category || detectCategory(description),
    description,
    currency: "INR",
    source: "csv",
    date: normalizeDate(row.date || row.Date || row["Transaction Date"] || ""),
    originalAmount,
    originalCurrency: detectedCurrency,
    conversionNote:
      detectedCurrency === "INR"
        ? `Original amount: ${originalAmount} INR`
        : `Converted ${originalAmount} ${detectedCurrency} to ${amountInINR} INR`
  };
}

export default function ImportData() {
  const [csvPreview, setCsvPreview] = useState([]);
  const [ocrText, setOcrText] = useState("");
  const [ocrPreview, setOcrPreview] = useState(null);
  const [loading, setLoading] = useState("");
  const [message, setMessage] = useState("");

  const handleCSV = (file) => {
    setMessage("");
    setLoading("Reading CSV file...");

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (result) => {
        const parsed = result.data
          .map(parseCsvRow)
          .filter((item) => item.amount > 0);

        setCsvPreview(parsed);
        setLoading("");
      },
      error: () => {
        setLoading("");
        setMessage("CSV reading failed.");
      }
    });
  };

  const handleReceiptOCR = async (file) => {
    setMessage("");
    setLoading("Reading receipt image with OCR...");

    try {
      const result = await Tesseract.recognize(file, "eng");
      const extractedText = result.data.text;
      const transaction = extractReceiptTransaction(extractedText);

      setOcrText(extractedText);
      setOcrPreview(transaction);
      setLoading("");
    } catch (error) {
      setLoading("");
      setMessage("OCR failed. Please try a clearer image.");
    }
  };

  const saveCSVTransactions = async () => {
    setLoading("Saving CSV transactions...");

    for (const item of csvPreview) {
      await API.post("/transactions", item);
    }

    setCsvPreview([]);
    setLoading("");
    setMessage("CSV transactions saved successfully.");
  };

  const saveOCRTransaction = async () => {
    if (!ocrPreview) return;

    setLoading("Saving OCR transaction...");

    await API.post("/transactions", ocrPreview);

    setMessage("OCR transaction saved successfully.");
    setOcrPreview(null);
    setOcrText("");
    setLoading("");
  };

  const updateOcrField = (field, value) => {
    setOcrPreview({
      ...ocrPreview,
      [field]: field === "amount" ? Number(value) : value
    });
  };

  return (
    <main className="mx-auto max-w-7xl px-5 py-8">
      <p className="eyebrow">Smart import</p>
      <h1 className="text-4xl font-black">CSV and Receipt OCR Import</h1>
      <p className="mt-2 text-slate-400">
        Upload bank CSV files or receipt images. The app extracts data, detects currency,
        converts non-INR amounts to INR, detects category, and fills transaction fields automatically.
      </p>

      {loading && <div className="panel mt-6 text-emerald-200">{loading}</div>}
      {message && <div className="panel mt-6 text-sky-200">{message}</div>}

      <section className="mt-6 grid gap-6 md:grid-cols-2">
        <div className="panel">
          <FileText className="text-emerald-300" size={32} />
          <h2 className="mt-4 text-2xl font-bold">Bank CSV Upload</h2>
          <p className="mt-2 text-sm text-slate-400">
            Upload CSV with date, description, debit, credit, amount, type, category, or currency columns.
          </p>

          <label className="mt-5 flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-white/20 p-8 text-center hover:bg-white/5">
            <UploadCloud className="text-slate-400" />
            <span className="mt-2 text-sm text-slate-300">Choose CSV file</span>
            <input
              type="file"
              accept=".csv"
              className="hidden"
              onChange={(e) => e.target.files[0] && handleCSV(e.target.files[0])}
            />
          </label>
        </div>

        <div className="panel">
          <ScanLine className="text-sky-300" size={32} />
          <h2 className="mt-4 text-2xl font-bold">Receipt OCR Upload</h2>
          <p className="mt-2 text-sm text-slate-400">
            OCR finds final total, detects currency, converts expense to INR, and predicts category.
          </p>

          <label className="mt-5 flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-white/20 p-8 text-center hover:bg-white/5">
            <UploadCloud className="text-slate-400" />
            <span className="mt-2 text-sm text-slate-300">Choose receipt image</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => e.target.files[0] && handleReceiptOCR(e.target.files[0])}
            />
          </label>
        </div>
      </section>

      {ocrPreview && (
        <section className="panel mt-6">
          <h2 className="text-2xl font-bold">Extracted Receipt Transaction</h2>
          <p className="mt-1 text-sm text-slate-400">
            Check the auto-filled values before saving. You can edit them if OCR reads incorrectly.
          </p>

          <div className="mt-5 grid gap-3 md:grid-cols-5">
            <select
              className="input"
              value={ocrPreview.type}
              onChange={(e) => updateOcrField("type", e.target.value)}
            >
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>

            <input
              className="input"
              value={ocrPreview.amount}
              onChange={(e) => updateOcrField("amount", e.target.value)}
              placeholder="Amount in INR"
            />

            <select
              className="input"
              value={ocrPreview.category}
              onChange={(e) => updateOcrField("category", e.target.value)}
            >
              <option>Food</option>
              <option>Travel</option>
              <option>Shopping</option>
              <option>Bills</option>
              <option>Education</option>
              <option>Health</option>
              <option>Rent</option>
              <option>Other</option>
            </select>

            <input
              className="input"
              value={ocrPreview.description}
              onChange={(e) => updateOcrField("description", e.target.value)}
              placeholder="Description"
            />

            <select
  className="input"
  value={ocrPreview.category}
  onChange={(e) => updateOcrField("category", e.target.value)}
>
  <option>Food</option>
  <option>Travel</option>
  <option>Shopping</option>
  <option>Bills</option>
  <option>Education</option>
  <option>Health</option>
  <option>Rent</option>
  <option>Salary</option>
  <option>Freelance</option>
  <option>Other</option>
</select>
          </div>

          {ocrPreview.conversionNote && (
            <div className="mt-4 rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-4 text-sm text-emerald-200">
              {ocrPreview.conversionNote}
            </div>
          )}

          <button onClick={saveOCRTransaction} className="btn mt-5 flex items-center gap-2">
            <Save size={18} />
            Save OCR Transaction
          </button>

          <pre className="mt-5 max-h-64 overflow-auto rounded-2xl bg-slate-950 p-4 text-sm text-slate-400">
            {ocrText}
          </pre>
        </section>
      )}

      {csvPreview.length > 0 && (
        <section className="panel mt-6">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <h2 className="text-2xl font-bold">CSV Preview</h2>
              <p className="text-sm text-slate-400">
                Amounts shown below are converted to INR before saving.
              </p>
            </div>

            <button onClick={saveCSVTransactions} className="btn flex items-center gap-2">
              <Save size={18} />
              Save All
            </button>
          </div>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="text-slate-400">
                  <th className="p-3">Date</th>
                  <th className="p-3">Type</th>
                  <th className="p-3">Description</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Original</th>
                  <th className="p-3">INR Amount</th>
                </tr>
              </thead>

              <tbody>
                {csvPreview.map((item, index) => (
                  <tr key={index} className="border-t border-white/10">
                    <td className="p-3">{item.date}</td>
                    <td className="p-3 capitalize">{item.type}</td>
                    <td className="p-3">{item.description}</td>
                    <td className="p-3">{item.category}</td>
                    <td className="p-3">
                      {item.originalAmount} {item.originalCurrency}
                    </td>
                    <td className="p-3">Rs {item.amount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </main>
  );
}