const express = require("express");
const router = express.Router();
const controller = require("../controllers/projectController");

router.post("/", controller.createProject);
router.get("/", controller.getProjects);

module.exports = router;
