const express = require("express");
const router  = express.Router();
const ctrl    = require("../controllers/projectController");

// ── Static routes FIRST (must be before /:id) ─────────────────────────────────
router.get("/active",    ctrl.getActiveProjects);
router.get("/completed", ctrl.getCompletedProjects);

// ── Project CRUD ───────────────────────────────────────────────────────────────
router.post(  "/",    ctrl.createProject);
router.get(   "/",    ctrl.getProjects);
router.get(   "/:id", ctrl.getProjectById);
router.put(   "/:id", ctrl.updateProject);
router.delete("/:id", ctrl.deleteProject);

// ── Publish / Unpublish ────────────────────────────────────────────────────────
router.put("/:id/publish",   ctrl.publishProject);
router.put("/:id/unpublish", ctrl.unpublishProject);

// ── Lots & Items ───────────────────────────────────────────────────────────────
router.post("/:id/lots",      ctrl.addLot);
router.post("/:id/items",     ctrl.addItemToLot);
router.put("/:id/items",      ctrl.updateItemInLot);
router.delete("/:id/items",   ctrl.deleteItemFromLot);
router.delete("/:id/lots",    ctrl.deleteLot);

// ── Section Updates ────────────────────────────────────────────────────────────
router.put("/:id/admin-info",     ctrl.updateAdminInfo);
router.put("/:id/technical-docs", ctrl.updateTechnicalDocs);

router.post("/:id/select-vendors", ctrl.selectVendorsForProject);


module.exports = router;