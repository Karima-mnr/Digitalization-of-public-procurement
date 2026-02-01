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
        announced: lot.announced,
        projectDeadline: lot.projectDeadline,
        warrantyDuration: lot.warrantyDuration,
        items: lot.items.map(item => ({
          numLot: item.numLot,
          designation: item.designation,
          description: item.description,
          quantity: item.quantity,
          unite: item.unite
          // NOTE: prixUnitaire and montant NOT included - vendors should not see admin prices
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
      announced: lot.announced,
      items: lot.items.map(item => ({
        numLot: item.numLot,
        designation: item.designation,
        description: item.description,
        quantity: item.quantity,
        unite: item.unite
      }))
    }));
    
    res.json(projectObj);
  } catch (error) {
    console.error("❌ Error fetching project details:", error);
    res.status(500).json({ error: "Failed to fetch project details" });
  }
};

// ✅ FIXED: Submit vendor quote - now accepts frontend data structure
exports.submitVendorQuote = async (req, res) => {
  try {
    const { 
      projectId, 
      lotId, 
      projectDeadline,      // ✅ NEW: from frontend
      warrantyDuration,     // ✅ NEW: from frontend
      items 
    } = req.body;

    console.log("📥 Received quote data:", req.body);

    // ✅ Validate required fields
    if (!projectId) {
      return res.status(400).json({ error: "Project ID is required" });
    }
    
    if (lotId === undefined) {
      return res.status(400).json({ error: "Lot ID is required" });
    }
    
    if (!items || items.length === 0) {
      return res.status(400).json({ error: "Quote items are required" });
    }

    if (!projectDeadline) {
      return res.status(400).json({ error: "Project deadline is required" });
    }

    if (!warrantyDuration) {
      return res.status(400).json({ error: "Warranty duration is required" });
    }

    // ✅ Verify project exists
    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ error: "Project not found" });
    }

    // ✅ Find the lot
    const lot = project.lots.find(l => l.lotId === lotId);
    if (!lot) {
      return res.status(404).json({ error: "Lot not found in project" });
    }

    // ✅ Calculate total and validate items
    let totalAmount = 0;
    const processedItems = items.map(item => {
      if (!item.vendorPrice || !item.vendorDescription) {
        throw new Error("All items must have price and description");
      }
      
      const montant = parseFloat(item.vendorPrice) * parseFloat(item.quantity);
      totalAmount += montant;
      
      return {
        numLot: item.numLot,
        designation: item.designation,
        quantity: item.quantity,
        vendorPrice: parseFloat(item.vendorPrice),
        vendorDescription: item.vendorDescription,
        vendorMontant: montant
      };
    });

    // ✅ Generate vendor info from email (temporary solution)
    // In production, this would come from authentication
    const vendorEmail = req.body.vendorEmail || `vendor_${Date.now()}@temp.com`;
    const vendorName = req.body.vendorName || `Vendor ${Date.now()}`;
    const vendorPhone = req.body.vendorPhone || '';

    // ✅ Create quote
    const quote = new Quote({
      projectId,
      lotId,
      lotName: lot.lotName,
      vendorName,
      vendorEmail,
      vendorPhone,
      projectDeadline: new Date(projectDeadline),
      warrantyDuration: parseInt(warrantyDuration),
      items: processedItems,
      totalAmount,
      notes: req.body.notes || '',
      status: 'pending'
      // vendorId is optional and will be null if vendor is not authenticated
    });

    await quote.save();

    console.log("✅ Vendor quote submitted successfully:", quote._id);
    
    res.json({ 
      message: "Quote submitted successfully", 
      quote: {
        _id: quote._id,
        projectId: quote.projectId,
        lotId: quote.lotId,
        lotName: quote.lotName,
        totalAmount: quote.totalAmount,
        status: quote.status,
        submittedAt: quote.submittedAt
      }
    });
    
  } catch (error) {
    console.error("❌ Error submitting vendor quote:", error);
    res.status(500).json({ 
      error: "Failed to submit quote",
      details: error.message 
    });
  }
};

// Get vendor quotes for admin (to review and compare)
exports.getVendorQuotes = async (req, res) => {
  try {
    const { projectId, lotId } = req.query;
    
    let query = {};
    if (projectId) query.projectId = projectId;
    if (lotId !== undefined) query.lotId = lotId;
    
    const quotes = await Quote.find(query)
      .populate("projectId", "projectName type")
      .sort({ createdAt: -1 });
    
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
    
    const quote = await Quote.findById(quoteId)
      .populate("projectId", "projectName type");
    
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
    
    console.log("✅ Quote status updated to:", status);
    res.json({ message: "Quote status updated", quote });
    
  } catch (error) {
    console.error("❌ Error updating quote status:", error);
    res.status(500).json({ error: "Failed to update quote status" });
  }
};

// ✅ NEW: Update vendor information in a quote (vendor only - only if pending)
exports.updateVendorInfo = async (req, res) => {
  try {
    const { quoteId } = req.params;
    const { vendorName, vendorEmail, vendorPhone } = req.body;

    // Validate required fields
    if (!vendorName || !vendorEmail) {
      return res.status(400).json({ error: "Vendor name and email are required" });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(vendorEmail)) {
      return res.status(400).json({ error: "Invalid email format" });
    }

    // Find the quote
    const quote = await Quote.findById(quoteId);
    
    if (!quote) {
      return res.status(404).json({ error: "Quote not found" });
    }

    // Only allow editing vendor info if quote is still pending
    if (quote.status !== 'pending') {
      return res.status(403).json({ 
        error: "Cannot update vendor information. Quote has already been " + quote.status 
      });
    }

    // Update vendor information
    quote.vendorName = vendorName.trim();
    quote.vendorEmail = vendorEmail.trim();
    quote.vendorPhone = vendorPhone ? vendorPhone.trim() : '';

    await quote.save();

    console.log("✅ Vendor information updated for quote:", quoteId);
    
    res.json({ 
      message: "Vendor information updated successfully", 
      quote: {
        _id: quote._id,
        vendorName: quote.vendorName,
        vendorEmail: quote.vendorEmail,
        vendorPhone: quote.vendorPhone
      }
    });
    
  } catch (error) {
    console.error("❌ Error updating vendor info:", error);
    res.status(500).json({ error: "Failed to update vendor information" });
  }
};

// ✅ NEW: Update entire quote (vendor can edit everything if pending)
exports.updateFullQuote = async (req, res) => {
  try {
    const { quoteId } = req.params;
    const { 
      vendorName, 
      vendorEmail, 
      vendorPhone, 
      projectDeadline,
      warrantyDuration,
      items,
      notes 
    } = req.body;

    console.log("📥 Received quote update:", req.body);

    // Validate required fields
    if (!vendorName || !vendorEmail) {
      return res.status(400).json({ error: "Vendor name and email are required" });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(vendorEmail)) {
      return res.status(400).json({ error: "Invalid email format" });
    }

    if (!projectDeadline) {
      return res.status(400).json({ error: "Project deadline is required" });
    }

    if (!warrantyDuration || parseInt(warrantyDuration) <= 0) {
      return res.status(400).json({ error: "Warranty duration must be greater than 0" });
    }

    if (!items || items.length === 0) {
      return res.status(400).json({ error: "Quote items are required" });
    }

    // Validate items
    for (let item of items) {
      if (!item.vendorPrice || parseFloat(item.vendorPrice) <= 0) {
        return res.status(400).json({ error: "All items must have a valid price greater than 0" });
      }
      if (!item.vendorDescription || item.vendorDescription.trim() === '') {
        return res.status(400).json({ error: "All items must have a description" });
      }
    }

    // Find the quote
    const quote = await Quote.findById(quoteId).populate("projectId", "projectName type");
    
    if (!quote) {
      return res.status(404).json({ error: "Quote not found" });
    }

    // Only allow editing if quote is still pending
    if (quote.status !== 'pending') {
      return res.status(403).json({ 
        error: `Cannot update quote. Quote has already been ${quote.status}` 
      });
    }

    // Calculate total and process items
    let totalAmount = 0;
    const processedItems = items.map(item => {
      const price = parseFloat(item.vendorPrice);
      const qty = parseFloat(item.quantity);
      const montant = price * qty;
      totalAmount += montant;
      
      return {
        numLot: item.numLot,
        designation: item.designation,
        quantity: qty,
        vendorPrice: price,
        vendorDescription: item.vendorDescription.trim(),
        vendorMontant: montant
      };
    });

    // Update quote
    quote.vendorName = vendorName.trim();
    quote.vendorEmail = vendorEmail.trim();
    quote.vendorPhone = vendorPhone ? vendorPhone.trim() : '';
    quote.projectDeadline = new Date(projectDeadline);
    quote.warrantyDuration = parseInt(warrantyDuration);
    quote.items = processedItems;
    quote.totalAmount = totalAmount;
    quote.notes = notes ? notes.trim() : '';

    await quote.save();

    console.log("✅ Quote fully updated:", quoteId);
    
    res.json({ 
      message: "Quote updated successfully", 
      quote: quote
    });
    
  } catch (error) {
    console.error("❌ Error updating quote:", error);
    res.status(500).json({ 
      error: "Failed to update quote",
      details: error.message 
    });
  }
};