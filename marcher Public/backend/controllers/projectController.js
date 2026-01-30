const Project = require("../models/Project");

// CREATE project
exports.createProject = async (req, res) => {
  try {
    const { projectName, type, lots } = req.body;

    // التحقق من البيانات
    if (!projectName || !type) {
      return res.status(400).json({
        status: "fail",
        message: "يرجى إدخال اسم المشروع ونوعه"
      });
    }

    if (!lots || lots.length === 0) {
      return res.status(400).json({
        status: "fail",
        message: "يرجى إضافة على الأقل lot واحد"
      });
    }

    // حساب montant لكل عنصر
    const processedLots = lots.map(lot => ({
      ...lot,
      items: lot.items.map(item => ({
        ...item,
        montant: item.quantity * item.price
      }))
    }));

    const projectData = {
      projectName,
      type,
      lots: processedLots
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

// GET all projects
exports.getProjects = async (req, res) => {
  try {
    const projects = await Project.find();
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
