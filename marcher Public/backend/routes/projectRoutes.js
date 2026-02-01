// backend/routes/projectRoutes.js
const express = require("express");
const router = express.Router();
const controller = require("../controllers/projectController");

// Main project routes
router.post("/", controller.createProject);
router.get("/", controller.getProjects);
router.get("/:id", controller.getProjectById);
router.put("/:id", controller.updateProject);
router.delete("/:id", controller.deleteProject);
// Add these routes
router.put('/:id/publish', controller.publishProject);
router.put('/:id/unpublish', controller.unpublishProject);

// Lot management routes
router.post("/:id/lots", controller.addLot);

// Item management routes
router.post("/:id/items", controller.addItemToLot);
// Backend route - projects.js
router.put('/projects/:id/publish', async (req, res) => {
  try {
    const { dateDebut, dateFin, dateOuverture } = req.body;
    
    // Validate dates
    if (!dateDebut || !dateFin || !dateOuverture) {
      return res.status(400).json({
        status: "error",
        message: "All dates are required for publishing"
      });
    }
    
    // Validate date logic
    const startDate = new Date(dateDebut);
    const endDate = new Date(dateFin);
    const openingDate = new Date(dateOuverture);
    
    if (startDate >= endDate) {
      return res.status(400).json({
        status: "error",
        message: "End date must be after start date"
      });
    }
    
    if (endDate >= openingDate) {
      return res.status(400).json({
        status: "error",
        message: "Opening date must be after end date"
      });
    }
    
    // Update project
    const project = await Project.findByIdAndUpdate(
      req.params.id,
      {
        dateDebut: startDate,
        dateFin: endDate,
        dateOuverture: openingDate,
        status: 'published'
      },
      { new: true }
    );
    
    if (!project) {
      return res.status(404).json({
        status: "error",
        message: "Project not found"
      });
    }
    
    res.json({
      status: "success",
      message: "Project published successfully",
      data: { project }
    });
  } catch (error) {
    console.error('Publish error:', error);
    res.status(500).json({
      status: "error",
      message: error.message
    });
  }
});
module.exports = router;