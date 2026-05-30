const express = require("express");
const multer = require("multer");
const { importCSV, ocrStub } = require("../controllers/importController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();
const upload = multer({ dest: "uploads/" });

router.post("/csv", protect, upload.single("file"), importCSV);
router.post("/ocr", protect, upload.single("image"), ocrStub);

module.exports = router;