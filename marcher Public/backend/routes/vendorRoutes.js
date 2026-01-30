const express = require("express");
const router = express.Router();
const vendorController = require("../controllers/vendorController");

// Vendor routes (public - no auth needed for demo)
router.get("/projects", vendorController.getProjectsForVendor);
router.get("/projects/:projectId", vendorController.getProjectDetailsForVendor);
router.post("/quote", vendorController.submitVendorQuote);

// Admin routes to review quotes
router.get("/quotes", vendorController.getVendorQuotes);
router.get("/quotes/:quoteId", vendorController.getVendorQuoteDetail);
router.put("/quotes/:quoteId/status", vendorController.updateQuoteStatus);

module.exports = router;
