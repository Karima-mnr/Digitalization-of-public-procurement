const express = require("express");
const router = express.Router();
const controller = require("../controllers/projectController");

router.post("/", controller.createProject);
router.get("/", controller.getProjects);
router.get("/:id", controller.getProjectById);
router.put("/:id", controller.updateProject);
router.delete("/:id", controller.deleteProject);
router.put('/:id/publish', controller.publishProject);
router.put('/:id/unpublish', controller.unpublishProject);

router.post("/:id/lots", controller.addLot);

router.post("/:id/items", controller.addItemToLot);
router.get('/active', controller.getActiveProjects); 
router.get('/completed', controller.getCompletedProjects); 
router.put("/:id/admin-info", controller.updateAdminInfo);
router.put("/:id/technical-docs", controller.updateTechnicalDocs);


router.put('/projects/:id/publish', async (req, res) => {
  try {
    const { dateDebut, dateFin, dateOuverture } = req.body;
    
    if (!dateDebut || !dateFin || !dateOuverture) {
      return res.status(400).json({
        status: "error",
        message: "All dates are required for publishing"
      });
    }
    if (!project.adminInfo?.isCompleted || !project.technicalDocs?.isCompleted) {
      return res.status(400).json({
        message: "Complete admin and technical parts first"
      });
    }
    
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