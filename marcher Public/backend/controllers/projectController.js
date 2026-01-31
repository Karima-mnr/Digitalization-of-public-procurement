const Project = require("../models/Project");

exports.createProject = async (req, res) => {
  try {
    const { projectName, type } = req.body;

    // التحقق من البيانات
    if (!projectName || !type) {
      return res.status(400).json({
        status: "fail",
        message: "يرجى إدخال اسم المشروع ونوعه"
      });
    }

    const validTypes = ["consultation", "bon_commande"];
    if (!validTypes.includes(type)) {
      return res.status(400).json({
        status: "fail",
        message: "نوع المشروع غير صالح"
      });
    }

    const projectData = {
      projectName,
      type,
      lots: [] 
    };

    const project = await Project.create(projectData);

    res.status(201).json({
      status: "success",
      data: { project }
    });
  } catch (err) {
    console.error("Error creating project:", err);
    res.status(400).json({
      status: "fail",
      message: err.message
    });
  }
};

exports.getProjects = async (req, res) => {
  try {
    const projects = await Project.find().sort({ createdAt: -1 });
    res.json({
      status: "success",
      data: { projects }
    });
  } catch (err) {
    console.error("Error fetching projects:", err);
    res.status(500).json({
      status: "fail",
      message: err.message
    });
  }
};