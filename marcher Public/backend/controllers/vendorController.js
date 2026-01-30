const Project = require("../models/Project");
const Quote = require("../models/Quote");

// Get all projects for vendor view (without admin prices)
exports.getProjectsForVendor = async (req, res) => {
  try {
    const projects = await Project.find({}).select("projectName type lots createdAt");
    
    // Remove price information from lots/items for vendor view
    const vendorProjects = projects.map(project => {
      const projectObj = project.toObject();
      projectObj.lots = projectObj.lots.map(lot => ({
        lotId: lot.lotId,
        lotName: lot.lotName,
        items: lot.items.map(item => ({
          numLot: item.numLot,
          designation: item.designation,
          quantity: item.quantity
          // NOTE: price NOT included - vendors should not see admin prices
        }))
      }));
      return projectObj;
    });

    res.json(vendorProjects);
  } catch (error) {
    console.error("❌ Error fetching projects for vendor:", error);
    res.status(500).json({ error: "Failed to fetch projects" });
  }
};

// Get specific project details for vendor (without prices)
exports.getProjectDetailsForVendor = async (req, res) => {
  try {
    const { projectId } = req.params;
    const project = await Project.findById(projectId);

    if (!project) {
      return res.status(404).json({ error: "Project not found" });
    }

    const projectObj = project.toObject();
    projectObj.lots = projectObj.lots.map(lot => ({
      lotId: lot.lotId,
      lotName: lot.lotName,
      items: lot.items.map(item => ({
        numLot: item.numLot,
        designation: item.designation,
        quantity: item.quantity
      }))
    }));

    res.json(projectObj);
  } catch (error) {
    console.error("❌ Error fetching project details:", error);
    res.status(500).json({ error: "Failed to fetch project details" });
  }
};

// Submit vendor quote for a lot
exports.submitVendorQuote = async (req, res) => {
  try {
    const { projectId, lotId, vendorName, vendorEmail, vendorPhone, items, notes } = req.body;

    // Validate required fields
    if (!projectId || lotId === undefined || !vendorName || !vendorEmail || !items || items.length === 0) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // Verify project exists
    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ error: "Project not found" });
    }

    // Find the lot
    const lot = project.lots.find(l => l.lotId === lotId);
    if (!lot) {
      return res.status(404).json({ error: "Lot not found" });
    }

    // Calculate total and validate items
    let totalPrice = 0;
    const processedItems = items.map(item => {
      const montant = item.vendorPrice * item.quantity;
      totalPrice += montant;
      return {
        ...item,
        vendorMontant: montant
      };
    });

    // Create quote
    const quote = new Quote({
      projectId,
      lotId,
      lotName: lot.lotName,
      vendorName,
      vendorEmail,
      vendorPhone,
      items: processedItems,
      totalPrice,
      notes
    });

    await quote.save();
    console.log("✅ Vendor quote submitted successfully");
    res.json({ message: "Quote submitted successfully", quote });
  } catch (error) {
    console.error("❌ Error submitting vendor quote:", error);
    res.status(500).json({ error: "Failed to submit quote" });
  }
};

// Get vendor quotes for admin (to review and compare)
exports.getVendorQuotes = async (req, res) => {
  try {
    const { projectId, lotId } = req.query;
    
    let query = {};
    if (projectId) query.projectId = projectId;
    if (lotId !== undefined) query.lotId = parseInt(lotId);

    const quotes = await Quote.find(query).populate("projectId", "projectName");
    res.json(quotes);
  } catch (error) {
    console.error("❌ Error fetching quotes:", error);
    res.status(500).json({ error: "Failed to fetch quotes" });
  }
};

// Get single vendor quote
exports.getVendorQuoteDetail = async (req, res) => {
  try {
    const { quoteId } = req.params;
    const quote = await Quote.findById(quoteId).populate("projectId", "projectName type");
    
    if (!quote) {
      return res.status(404).json({ error: "Quote not found" });
    }

    res.json(quote);
  } catch (error) {
    console.error("❌ Error fetching quote details:", error);
    res.status(500).json({ error: "Failed to fetch quote details" });
  }
};

// Update quote status (admin only - accept/reject)
exports.updateQuoteStatus = async (req, res) => {
  try {
    const { quoteId } = req.params;
    const { status } = req.body;

    if (!["pending", "accepted", "rejected"].includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }

    const quote = await Quote.findByIdAndUpdate(
      quoteId,
      { status },
      { new: true }
    );

    if (!quote) {
      return res.status(404).json({ error: "Quote not found" });
    }

    console.log("✅ Quote status updated");
    res.json({ message: "Quote status updated", quote });
  } catch (error) {
    console.error("❌ Error updating quote status:", error);
    res.status(500).json({ error: "Failed to update quote status" });
  }
};
