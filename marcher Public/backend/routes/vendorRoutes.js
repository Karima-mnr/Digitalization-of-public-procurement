const express = require("express");
const router = express.Router();
const vendorController = require("../controllers/vendorController");

// Vendor routes (public - no auth needed for demo)router.get('/projects', vendorController.getVendorProjects);
router.get('/projects', vendorController.getVendorProjects);

// Get single project details
router.get('/projects/:id', vendorController.getVendorProjectById);
// Get single project details
router.post("/quoteS", vendorController.submitVendorQuote);

// Vendor quote management
router.get("/quotesS", vendorController.getVendorQuotes);
router.get("/quotesS/:quoteId", vendorController.getVendorQuoteDetail);

// ✅ Update vendor information only
router.put("/quotesS/:quoteId/vendor-info", vendorController.updateVendorInfo);

// ✅ NEW: Update entire quote (all fields)
router.put("/quotes/:quoteId", vendorController.updateFullQuote);

// Admin routes to review quotes
router.put("/quotes/:quoteId/status", vendorController.updateQuoteStatus);

// router.get('/vendors', vendorController.getUniqueVendors);

router.get('/vendors-from-quotes', vendorController.getVendorsFromQuotes);
router.get('/vendors', vendorController.getVendorsFromQuotes); // Also add as /vendors


module.exports = router;