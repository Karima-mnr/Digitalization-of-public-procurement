const Project = require("../models/Project");

// ─── HELPERS ──────────────────────────────────────────────────────────────────
const notFound = (res) =>
  res.status(404).json({ status: "fail", message: "Project not found" });

const formatDates = (project) => {
  const obj = project.toObject();
  const fmt = (d) => (d ? new Date(d).toISOString().split("T")[0] : null);
  return {
    ...obj,
    publicationDate:    fmt(obj.publicationDate),
    submissionDeadline: fmt(obj.submissionDeadline),
    offersOpeningTime:  fmt(obj.offersOpeningTime)
  };
};

// ─── CREATE ───────────────────────────────────────────────────────────────────
exports.createProject = async (req, res) => {
  try {
    const { projectName, type } = req.body;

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

    const project = await Project.create({
      projectName,
      type,
      technicalDocs: { lots: [] }
    });

    res.status(201).json({ status: "success", data: { project } });
  } catch (err) {
    console.error("Error creating project:", err);
    res.status(400).json({ status: "fail", message: err.message });
  }
};

// ─── GET ALL ──────────────────────────────────────────────────────────────────
exports.getProjects = async (req, res) => {
  try {
    const projects = await Project.find().sort({ createdAt: -1 });
    res.json({ status: "success", data: { projects } });
  } catch (err) {
    res.status(500).json({ status: "fail", message: err.message });
  }
};

// ─── GET ACTIVE ───────────────────────────────────────────────────────────────
exports.getActiveProjects = async (req, res) => {
  try {
    const today = new Date();

    const projects = await Project.find({
      status: "published",
      submissionDeadline: { $gt: today }
    })
      .sort({ submissionDeadline: 1 })
      .select("-__v");

    const formatted = projects.map(formatDates);

    res.json({
      status: "success",
      results: formatted.length,
      data: { projects: formatted }
    });
  } catch (err) {
    res.status(500).json({ status: "fail", message: err.message });
  }
};

// ─── GET COMPLETED ────────────────────────────────────────────────────────────
exports.getCompletedProjects = async (req, res) => {
  try {
    const today = new Date();

    const projects = await Project.find({
      status: "published",
      submissionDeadline: { $lt: today }
    })
      .sort({ submissionDeadline: -1 })
      .select("-__v");

    const formatted = projects.map(formatDates);

    res.json({
      status: "success",
      results: formatted.length,
      data: { projects: formatted }
    });
  } catch (err) {
    res.status(500).json({ status: "fail", message: err.message });
  }
};

// ─── GET BY ID ────────────────────────────────────────────────────────────────
exports.getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return notFound(res);

    res.json({ status: "success", data: { project } });
  } catch (err) {
    if (err.kind === "ObjectId") return notFound(res);
    res.status(500).json({ status: "fail", message: err.message });
  }
};

// ─── UPDATE (basic fields) ────────────────────────────────────────────────────
exports.updateProject = async (req, res) => {
  try {
    const { projectName, type } = req.body;

    const project = await Project.findById(req.params.id);
    if (!project) return notFound(res);

    if (projectName !== undefined) project.projectName = projectName;
    if (type !== undefined) {
      if (!["consultation", "bon_commande"].includes(type)) {
        return res.status(400).json({
          status: "fail",
          message: "نوع المشروع غير صالح"
        });
      }
      project.type = type;
    }

    await project.save();
    res.json({ status: "success", data: { project } });
  } catch (err) {
    if (err.kind === "ObjectId") return notFound(res);
    res.status(400).json({ status: "fail", message: err.message });
  }
};

// ─── DELETE ───────────────────────────────────────────────────────────────────
exports.deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return notFound(res);

    await Project.deleteOne({ _id: req.params.id });
    res.json({ status: "success", message: "Project deleted successfully" });
  } catch (err) {
    if (err.kind === "ObjectId") return notFound(res);
    res.status(500).json({ status: "fail", message: err.message });
  }
};

// ─── ADMIN INFO ───────────────────────────────────────────────────────────────
exports.updateAdminInfo = async (req, res) => {
  try {
    const {
      legalClauses,
      procurementMethod,
      paymentMethod,
      performanceGuarantee,
      delayPenalties,
      completedBy
    } = req.body;

    const project = await Project.findById(req.params.id);
    if (!project) return notFound(res);

    project.adminInfo = {
      legalClauses,
      procurementMethod,
      paymentMethod,
      performanceGuarantee,
      delayPenalties,
      completedBy,
      isCompleted: true
    };

    await project.save();
    res.json({
      status: "success",
      message: "Admin info updated",
      data: { project }
    });
  } catch (err) {
    res.status(500).json({ status: "fail", message: err.message });
  }
};

// ─── TECHNICAL DOCS (FIXED - PRESERVES LOTS AND ITEMS) ───────────────────────
exports.updateTechnicalDocs = async (req, res) => {
  try {
    const { selectionCriteria, duration, completedBy, lots } = req.body;

    const project = await Project.findById(req.params.id);
    if (!project) return notFound(res);

    // IMPORTANT: Preserve existing lots if not provided in the request
    // If lots are provided in the request body, use them; otherwise keep existing lots
    const updatedLots = lots !== undefined ? lots : project.technicalDocs.lots;

    // Update technicalDocs while preserving existing data
    project.technicalDocs = {
      lots: updatedLots,
      selectionCriteria: selectionCriteria !== undefined ? selectionCriteria : project.technicalDocs.selectionCriteria,
      duration: duration !== undefined ? duration : project.technicalDocs.duration,
      completedBy: completedBy !== undefined ? completedBy : project.technicalDocs.completedBy,
      isCompleted: true // Mark as completed when saving
    };

    await project.save();
    
    res.json({
      status: "success",
      message: "Technical docs updated successfully",
      data: { project }
    });
  } catch (err) {
    console.error("Error updating technical docs:", err);
    res.status(500).json({ status: "fail", message: err.message });
  }
};

// ─── ADD LOT ──────────────────────────────────────────────────────────────────
exports.addLot = async (req, res) => {
  try {
    const { lotName } = req.body;

    if (!lotName) {
      return res.status(400).json({
        status: "fail",
        message: "يرجى إدخال اسم الـ Lot"
      });
    }

    const project = await Project.findById(req.params.id);
    if (!project) return notFound(res);

    const lots = project.technicalDocs.lots;
    const newLotId =
      lots.length > 0 ? Math.max(...lots.map((l) => l.lotId)) + 1 : 1;

    lots.push({ lotId: newLotId, lotName, items: [] });

    await project.save();
    res.status(201).json({ status: "success", data: { project } });
  } catch (err) {
    res.status(400).json({ status: "fail", message: err.message });
  }
};

// ─── ADD ITEM TO LOT ──────────────────────────────────────────────────────────
exports.addItemToLot = async (req, res) => {
  try {
    const { lotId, designation, unit, quantity, price, descriptiveBill } = req.body;

    if (!lotId || !designation || !unit || quantity == null || price == null) {
      return res.status(400).json({
        status: "fail",
        message:
          "يرجى إدخال جميع بيانات العنصر (lotId, designation, unit, quantity, price)"
      });
    }

    const project = await Project.findById(req.params.id);
    if (!project) return notFound(res);

    const lot = project.technicalDocs.lots.find(
      (l) => l.lotId === parseInt(lotId)
    );
    if (!lot) {
      return res.status(404).json({ status: "fail", message: "Lot not found" });
    }

    lot.items.push({
      designation,
      unit,
      quantity: parseFloat(quantity),
      price: parseFloat(price),
      descriptiveBill: descriptiveBill || ""
    });

    await project.save();
    res.status(201).json({ status: "success", data: { project } });
  } catch (err) {
    res.status(400).json({ status: "fail", message: err.message });
  }
};

// ─── UPDATE ITEM IN LOT ───────────────────────────────────────────────────────
exports.updateItemInLot = async (req, res) => {
  try {
    const { lotId, itemIndex, designation, unit, quantity, price, descriptiveBill } = req.body;

    const project = await Project.findById(req.params.id);
    if (!project) return notFound(res);

    const lot = project.technicalDocs.lots.find(
      (l) => l.lotId === parseInt(lotId)
    );
    if (!lot) {
      return res.status(404).json({ status: "fail", message: "Lot not found" });
    }

    if (itemIndex < 0 || itemIndex >= lot.items.length) {
      return res.status(404).json({ status: "fail", message: "Item not found" });
    }

    // Update item fields
    if (designation !== undefined) lot.items[itemIndex].designation = designation;
    if (unit !== undefined) lot.items[itemIndex].unit = unit;
    if (quantity !== undefined) lot.items[itemIndex].quantity = parseFloat(quantity);
    if (price !== undefined) lot.items[itemIndex].price = parseFloat(price);
    if (descriptiveBill !== undefined) lot.items[itemIndex].descriptiveBill = descriptiveBill;

    await project.save();
    res.json({
      status: "success",
      message: "Item updated successfully",
      data: { project }
    });
  } catch (err) {
    res.status(500).json({ status: "fail", message: err.message });
  }
};

// ─── DELETE ITEM FROM LOT ─────────────────────────────────────────────────────
exports.deleteItemFromLot = async (req, res) => {
  try {
    const { lotId, itemIndex } = req.body;

    const project = await Project.findById(req.params.id);
    if (!project) return notFound(res);

    const lot = project.technicalDocs.lots.find(
      (l) => l.lotId === parseInt(lotId)
    );
    if (!lot) {
      return res.status(404).json({ status: "fail", message: "Lot not found" });
    }

    if (itemIndex < 0 || itemIndex >= lot.items.length) {
      return res.status(404).json({ status: "fail", message: "Item not found" });
    }

    lot.items.splice(itemIndex, 1);

    await project.save();
    res.json({
      status: "success",
      message: "Item deleted successfully",
      data: { project }
    });
  } catch (err) {
    res.status(500).json({ status: "fail", message: err.message });
  }
};

// ─── DELETE LOT ───────────────────────────────────────────────────────────────
exports.deleteLot = async (req, res) => {
  try {
    const { lotId } = req.body;

    const project = await Project.findById(req.params.id);
    if (!project) return notFound(res);

    const lotIndex = project.technicalDocs.lots.findIndex(
      (l) => l.lotId === parseInt(lotId)
    );
    
    if (lotIndex === -1) {
      return res.status(404).json({ status: "fail", message: "Lot not found" });
    }

    project.technicalDocs.lots.splice(lotIndex, 1);

    await project.save();
    res.json({
      status: "success",
      message: "Lot deleted successfully",
      data: { project }
    });
  } catch (err) {
    res.status(500).json({ status: "fail", message: err.message });
  }
};

// ─── PUBLISH ──────────────────────────────────────────────────────────────────
exports.publishProject = async (req, res) => {
  try {
    const { publicationDate, submissionDeadline, offersOpeningTime } = req.body;

    const project = await Project.findById(req.params.id);
    if (!project) return notFound(res);

    if (project.type !== "consultation") {
      return res.status(400).json({
        status: "fail",
        message: "Only consultation projects can be published."
      });
    }

    if (!project.adminInfo?.isCompleted || !project.technicalDocs?.isCompleted) {
      return res.status(400).json({
        status: "fail",
        message: "يجب إكمال القسم الإداري والوثائق التقنية قبل النشر"
      });
    }

    if (!publicationDate || !submissionDeadline || !offersOpeningTime) {
      return res.status(400).json({
        status: "fail",
        message:
          "All dates are required: publicationDate, submissionDeadline, offersOpeningTime"
      });
    }

    const pubDate     = new Date(publicationDate);
    const deadline    = new Date(submissionDeadline);
    const openingTime = new Date(offersOpeningTime);
    const today       = new Date();
    today.setHours(0, 0, 0, 0);

    if ([pubDate, deadline, openingTime].some((d) => isNaN(d.getTime()))) {
      return res.status(400).json({
        status: "fail",
        message: "Invalid date format (use YYYY-MM-DD)"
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
    if (openingTime <= deadline) {
      return res.status(400).json({
        status: "fail",
        message: "Offers opening time must be after submission deadline"
      });
    }

    project.publicationDate    = pubDate;
    project.submissionDeadline = deadline;
    project.offersOpeningTime  = openingTime;
    project.status             = "published";

    await project.save();
    res.json({
      status: "success",
      message: "Consultation published successfully",
      data: { project }
    });
  } catch (err) {
    res.status(500).json({ status: "fail", message: err.message });
  }
};

// ─── UNPUBLISH ────────────────────────────────────────────────────────────────
exports.unpublishProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return notFound(res);

    project.publicationDate    = null;
    project.submissionDeadline = null;
    project.offersOpeningTime  = null;
    project.status             = "draft";

    await project.save();
    res.json({
      status: "success",
      message: "Project unpublished successfully",
      data: { project }
    });
  } catch (err) {
    res.status(500).json({ status: "fail", message: err.message });
  }
};