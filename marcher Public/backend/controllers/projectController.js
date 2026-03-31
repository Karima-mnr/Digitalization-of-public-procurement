// backend/controllers/projectController.js
const Project = require("../models/Project");

// CREATE project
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


exports.updateAdminInfo = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    project.adminInfo = {
      ...req.body,
      isCompleted: true
    };

    await project.save();

    res.json({
      message: "Admin info updated",
      project
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateTechnicalDocs = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    project.technicalDocs = {
      ...req.body,
      isCompleted: true
    };

    await project.save();

    res.json({
      message: "Technical docs updated",
      project
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


// GET all projects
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

// GET single project by ID
exports.getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    
    if (!project) {
      return res.status(404).json({
        status: "fail",
        message: "Project not found"
      });
    }

    res.json({
      status: "success",
      data: { project }
    });
  } catch (err) {
    console.error("Error fetching project:", err);
    
    // Handle invalid ObjectId
    if (err.kind === 'ObjectId') {
      return res.status(404).json({
        status: "fail",
        message: "Project not found"
      });
    }
    
    res.status(500).json({
      status: "fail",
      message: err.message
    });
  }
};

// UPDATE project - add lots and items
exports.updateProject = async (req, res) => {
  try {
    const { projectName, type, lots } = req.body;
    
    // Find the project
    const project = await Project.findById(req.params.id);
    
    if (!project) {
      return res.status(404).json({
        status: "fail",
        message: "Project not found"
      });
    }

    // Update basic fields if provided
    if (projectName !== undefined) project.projectName = projectName;
    if (type !== undefined) {
      const validTypes = ["consultation", "bon_commande"];
      if (!validTypes.includes(type)) {
        return res.status(400).json({
          status: "fail",
          message: "نوع المشروع غير صالح"
        });
      }
      project.type = type;
    }
    
    // Update lots if provided
    if (lots !== undefined) {
      // Validate and process lots
      const processedLots = lots.map(lot => ({
        lotId: lot.lotId,
        lotName: lot.lotName,
        items: lot.items.map(item => ({
          numLot: item.numLot,
          designation: item.designation,
          quantity: item.quantity || 0,
          price: item.price || 0,
          montant: (item.quantity || 0) * (item.price || 0)
        }))
      }));
      
      project.lots = processedLots;
    }

    // Save the updated project
    await project.save();

    res.json({
      status: "success",
      data: { project }
    });
  } catch (err) {
    console.error("Error updating project:", err);
    
    if (err.kind === 'ObjectId') {
      return res.status(404).json({
        status: "fail",
        message: "Project not found"
      });
    }
    
    res.status(400).json({
      status: "fail",
      message: err.message
    });
  }
};

// DELETE project
exports.deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    
    if (!project) {
      return res.status(404).json({
        status: "fail",
        message: "Project not found"
      });
    }

    await Project.deleteOne({ _id: req.params.id });

    res.json({
      status: "success",
      message: "Project deleted successfully"
    });
  } catch (err) {
    console.error("Error deleting project:", err);
    
    if (err.kind === 'ObjectId') {
      return res.status(404).json({
        status: "fail",
        message: "Project not found"
      });
    }
    
    res.status(500).json({
      status: "fail",
      message: err.message
    });
  }
};

// ADD lot to project
exports.addLot = async (req, res) => {
  try {
    const { lotName } = req.body;
    const projectId = req.params.id;
    
    if (!lotName) {
      return res.status(400).json({
        status: "fail",
        message: "يرجى إدخال اسم الـ Lot"
      });
    }
    
    const project = await Project.findById(projectId);
    
    if (!project) {
      return res.status(404).json({
        status: "fail",
        message: "Project not found"
      });
    }
    
    // Generate new lotId
    const newLotId = project.lots.length > 0 
      ? Math.max(...project.lots.map(lot => lot.lotId)) + 1 
      : 1;
    
    // Add new lot
    project.lots.push({
      lotId: newLotId,
      lotName: lotName,
      items: []
    });
    
    await project.save();
    
    res.status(201).json({
      status: "success",
      data: { project }
    });
  } catch (err) {
    console.error("Error adding lot:", err);
    res.status(400).json({
      status: "fail",
      message: err.message
    });
  }
};

exports.addItemToLot = async (req, res) => {
  try {
    const { lotId, designation, quantity, price } = req.body;
    const projectId = req.params.id;
    
    if (!lotId || !designation || !quantity || !price) {
      return res.status(400).json({
        status: "fail",
        message: "يرجى إدخال جميع بيانات العنصر"
      });
    }
    
    const project = await Project.findById(projectId);
    
    if (!project) {
      return res.status(404).json({
        status: "fail",
        message: "Project not found"
      });
    }
    
    const lotIndex = project.lots.findIndex(lot => lot.lotId === parseInt(lotId));
    
    if (lotIndex === -1) {
      return res.status(404).json({
        status: "fail",
        message: "Lot not found"
      });
    }
    
    project.lots[lotIndex].items.push({
      numLot: parseInt(lotId),
      designation: designation,
      quantity: parseInt(quantity),
      price: parseInt(price),
      montant: parseInt(quantity) * parseInt(price)
    });
    
    await project.save();
    
    res.status(201).json({
      status: "success",
      data: { project }
    });
  } catch (err) {
    console.error("Error adding item:", err);
    res.status(400).json({
      status: "fail",
      message: err.message
    });
  }
};
exports.publishProject = async (req, res) => {
  try {
    const { publicationDate, submissionDeadline, offersOpeningDate } = req.body;
    const projectId = req.params.id;
    
    console.log('Publishing project:', projectId);
    console.log('Received dates:', { publicationDate, submissionDeadline, offersOpeningDate });
    
    const project = await Project.findById(projectId);
    
    if (!project) {
      return res.status(404).json({
        status: "fail",
        message: "Project not found"
      });
    }
    
    if (project.type !== 'consultation') {
      return res.status(400).json({
        status: "fail",
        message: "Only consultation projects can be published. Purchase orders have different workflow."
      });
    }
    
    if (!publicationDate || !submissionDeadline || !offersOpeningDate) {
      return res.status(400).json({
        status: "fail",
        message: "All dates are required: publicationDate, submissionDeadline, offersOpeningDate"
      });
    }
    
    const pubDate = new Date(publicationDate);
    const deadline = new Date(submissionDeadline);
    const openingDate = new Date(offersOpeningDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (isNaN(pubDate.getTime()) || isNaN(deadline.getTime()) || isNaN(openingDate.getTime())) {
      return res.status(400).json({
        status: "fail",
        message: "Invalid date format. Please use YYYY-MM-DD format"
      });
    }
    
    if (pubDate < today) {
      return res.status(400).json({
        status: "fail",
        message: "Publication date must be today or in the future"
      });
    }
    
    if (deadline <= pubDate) {
      return res.status(400).json({
        status: "fail",
        message: "Submission deadline must be after publication date"
      });
    }
    
    if (openingDate <= deadline) {
      return res.status(400).json({
        status: "fail",
        message: "Offers opening date must be after submission deadline"
      });
    }
    
    project.publicationDate = publicationDate;  
    project.submissionDeadline = submissionDeadline; 
    project.offersOpeningDate = offersOpeningDate; 
    project.status = 'published';
    
    await project.save();
    
    console.log('Project published successfully:', project);
    
    res.json({
      status: "success",
      message: "Consultation published successfully",
      data: { project }
    });
    
  } catch (err) {
    console.error("Error publishing project:", err);
    res.status(500).json({
      status: "fail",
      message: err.message
    });
  }
};
exports.unpublishProject = async (req, res) => {
  try {
    const projectId = req.params.id;
    
    const project = await Project.findById(projectId);
    
    if (!project) {
      return res.status(404).json({
        status: "fail",
        message: "Project not found"
      });
    }
    
    project.publicationDate = null;
    project.submissionDeadline = null;
    project.offersOpeningDate = null;
    project.status = 'draft';
    
    await project.save();
    
    res.json({
      status: "success",
      message: "Project unpublished successfully",
      data: { project }
    });
    
  } catch (err) {
    console.error("Error unpublishing project:", err);
    res.status(500).json({
      status: "fail",
      message: err.message
    });
  }
};
exports.getActiveProjects = async (req, res) => {
  try {
    const today = new Date();
    
    const projects = await Project.find({
      status: 'published',
      submissionDeadline: { $gt: today }
    })
    .sort({ submissionDeadline: 1 })
    .select('-__v'); 
    
    const formattedProjects = projects.map(project => ({
      ...project.toObject(),
      publicationDate: project.publicationDate ? project.publicationDate.toISOString().split('T')[0] : null,
      submissionDeadline: project.submissionDeadline ? project.submissionDeadline.toISOString().split('T')[0] : null,
      offersOpeningDate: project.offersOpeningDate ? project.offersOpeningDate.toISOString().split('T')[0] : null,
    }));
    
    res.json({
      status: "success",
      results: formattedProjects.length,
      data: { projects: formattedProjects }
    });
    
  } catch (err) {
    console.error("Error fetching active projects:", err);
    res.status(500).json({
      status: "fail",
      message: err.message
    });
  }
};

exports.getCompletedProjects = async (req, res) => {
  try {
    const today = new Date();
    
    const projects = await Project.find({
      status: 'published',
      submissionDeadline: { $lt: today }
    })
    .sort({ submissionDeadline: -1 }) 
    .select('-__v');
    
    const formattedProjects = projects.map(project => ({
      ...project.toObject(),
      publicationDate: project.publicationDate ? project.publicationDate.toISOString().split('T')[0] : null,
      submissionDeadline: project.submissionDeadline ? project.submissionDeadline.toISOString().split('T')[0] : null,
      offersOpeningDate: project.offersOpeningDate ? project.offersOpeningDate.toISOString().split('T')[0] : null,
    }));
    
    res.json({
      status: "success",
      results: formattedProjects.length,
      data: { projects: formattedProjects }
    });
    
  } catch (err) {
    console.error("Error fetching completed projects:", err);
    res.status(500).json({
      status: "fail",
      message: err.message
    });
  }
};