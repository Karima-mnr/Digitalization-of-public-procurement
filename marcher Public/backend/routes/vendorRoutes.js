const express = require("express");
const router = express.Router();
const vendorController = require("../controllers/vendorController");

// Vendor routes (public - no auth needed for demo)
router.get("/projects", vendorController.getProjectsForVendor);
router.get("/projects/:projectId", vendorController.getProjectDetailsForVendor);
router.post("/quote", vendorController.submitVendorQuote);

// Vendor quote management
router.get("/quotes", vendorController.getVendorQuotes);
router.get("/quotes/:quoteId", vendorController.getVendorQuoteDetail);

// ✅ Update vendor information only
router.put("/quotes/:quoteId/vendor-info", vendorController.updateVendorInfo);

// ✅ NEW: Update entire quote (all fields)
router.put("/quotes/:quoteId", vendorController.updateFullQuote);

// Admin routes to review quotes
router.put("/quotes/:quoteId/status", vendorController.updateQuoteStatus);

module.exports = router;