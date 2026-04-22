const Project = require("../models/Project");
const Quote = require("../models/Quote");

// Get all projects for vendor view (without admin prices)
exports.getVendorProjects = async (req, res) => {
  try {
    // Fetch only published consultation projects
    const projects = await Project.find({
      type: 'consultation',
      status: 'published'
    }).sort({ createdAt: -1 });

    console.log(`Found ${projects.length} published consultation projects`);

    res.json(projects);
  } catch (err) {
    console.error("Error fetching vendor projects:", err);
    res.status(500).json({
      status: "fail",
      message: err.message
    });
  }
};

// GET single project details for vendor
exports.getVendorProjectById = async (req, res) => {
  try {
    const project = await Project.findOne({
      _id: req.params.id,
      type: 'consultation',
      status: 'published'
    });
    
    if (!project) {
      return res.status(404).json({
        status: "fail",
        message: "Project not found or not available"
      });
    }

    res.json({
      status: "success",
      data: { project }
    });
  } catch (err) {
    console.error("Error fetching vendor project:", err);
    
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

    // TVA handling (optional)
    const tvaPercent = parseFloat(req.body.tvaPercent) || 0;
    const tvaAmount = (totalAmount * tvaPercent) / 100;
    const totalWithTax = totalAmount + tvaAmount;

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
      tvaPercent,
      tvaAmount,
      totalWithTax,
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
        tvaPercent: quote.tvaPercent,
        tvaAmount: quote.tvaAmount,
        totalWithTax: quote.totalWithTax,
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

    // TVA handling for updateFullQuote
    const tvaPercent = parseFloat(req.body.tvaPercent) || 0;
    const tvaAmount = (totalAmount * tvaPercent) / 100;
    const totalWithTax = totalAmount + tvaAmount;

    // Update quote
    quote.vendorName = vendorName.trim();
    quote.vendorEmail = vendorEmail.trim();
    quote.vendorPhone = vendorPhone ? vendorPhone.trim() : '';
    quote.projectDeadline = new Date(projectDeadline);
    quote.warrantyDuration = parseInt(warrantyDuration);
    quote.items = processedItems;
    quote.totalAmount = totalAmount;
    quote.tvaPercent = tvaPercent;
    quote.tvaAmount = tvaAmount;
    quote.totalWithTax = totalWithTax;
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
// Get unique vendors from Quotes collection
// In backend/controllers/vendorController.js
// Get vendors from Quotes collection (where role is vendor)
// Get all vendors from Quotes collection (without role filter)
exports.getUniqueVendors = async (req, res) => {
  try {
    console.log('Fetching all vendors from Quotes collection...');
    
    // Get all documents from Quotes collection
    const allDocs = await Quote.find({}).lean();
    console.log(`Total documents in Quotes: ${allDocs.length}`);
    
    // Extract unique vendors by email
    const vendorMap = new Map();
    
    allDocs.forEach(doc => {
      // Check if this document has vendor fields
      if (doc.name && doc.email) {
        if (!vendorMap.has(doc.email)) {
          vendorMap.set(doc.email, {
            name: doc.name,
            email: doc.email,
            phone: doc.phone || ''
          });
        }
      }
    });
    
    const vendors = Array.from(vendorMap.values()).map((v, index) => ({
      _id: v.email || `vendor_${index}`,
      name: v.name,
      email: v.email,
      phone: v.phone || ''
    }));
    
    console.log(`Found ${vendors.length} unique vendors in Quotes`);
    console.log('Vendors:', vendors);
    
    res.json({
      status: 'success',
      data: { vendors },
      count: vendors.length
    });
    
  } catch (error) {
    console.error('Error fetching vendors from Quotes:', error);
    res.status(500).json({
      status: 'fail',
      message: 'Error fetching vendors: ' + error.message
    });
  }
};

// Add this function to get vendors from users collection
exports.getVendorsFromUsers = async (req, res) => {
  try {
    const User = require("../models/User"); // Make sure you have User model
    
    const vendors = await User.find({ role: 'vendor' }).select('name email phone').sort({ name: 1 });
    
    console.log(`Found ${vendors.length} vendors in users collection`);
    
    res.json({
      status: 'success',
      data: { vendors },
      count: vendors.length
    });
  } catch (error) {
    console.error('Error fetching vendors from users:', error);
    res.status(500).json({
      status: 'fail',
      message: error.message
    });
  }
};

// Add this new function to get vendors from quotes collection
exports.getVendorsFromQuotes = async (req, res) => {
  try {
    console.log('Fetching unique vendors from Quotes collection...');
    
    // Get unique vendors from Quotes collection
    const uniqueVendors = await Quote.aggregate([
      {
        $group: {
          _id: "$vendorEmail",
          name: { $first: "$vendorName" },
          email: { $first: "$vendorEmail" },
          phone: { $first: "$vendorPhone" }
        }
      },
      {
        $project: {
          _id: 0,
          id: "$_id",
          name: 1,
          email: 1,
          phone: 1
        }
      },
      { $sort: { name: 1 } }
    ]);
    
    console.log(`Found ${uniqueVendors.length} unique vendors in Quotes`);
    
    // Format vendors for frontend
    const vendors = uniqueVendors.map(v => ({
      _id: v.id,
      name: v.name,
      email: v.email,
      phone: v.phone || ''
    }));
    
    res.json({
      status: 'success',
      data: { vendors },
      count: vendors.length
    });
    
  } catch (error) {
    console.error('Error fetching vendors from Quotes:', error);
    res.status(500).json({
      status: 'fail',
      message: 'Error fetching vendors from database: ' + error.message
    });
  }
};

// backend/controllers/vendorController.js
exports.getAllVendorsFromQuotes = async (req, res) => {
  try {
    console.log('========== GETTING VENDORS FROM QUOTES ==========');
    
    // Get all documents from quotes collection
    const allQuotes = await Quote.find({});
    
    console.log('Total quotes found:', allQuotes.length);
    
    if (allQuotes.length === 0) {
      return res.json({
        status: 'success',
        data: { vendors: [] },
        message: 'No quotes found in database'
      });
    }
    
    // Log the first quote to see its structure
    if (allQuotes.length > 0) {
      console.log('First quote structure:', JSON.stringify(allQuotes[0], null, 2));
    }
    
    // Extract unique vendors by email
    const uniqueVendors = new Map();
    
    allQuotes.forEach(quote => {
      // Convert quote to plain object
      const quoteObj = quote.toObject ? quote.toObject() : quote;
      
      // Try different possible field names
      const vendorName = quoteObj.name || quoteObj.vendorName || quoteObj.companyName;
      const vendorEmail = quoteObj.email || quoteObj.vendorEmail;
      const vendorPhone = quoteObj.phone || quoteObj.vendorPhone || '';
      
      console.log('Processing quote:', { vendorName, vendorEmail, vendorPhone });
      
      // Only add if we have a name and email
      if (vendorName && vendorEmail) {
        if (!uniqueVendors.has(vendorEmail)) {
          uniqueVendors.set(vendorEmail, {
            _id: vendorEmail,
            name: vendorName,
            email: vendorEmail,
            phone: vendorPhone
          });
        }
      }
    });
    
    const vendors = Array.from(uniqueVendors.values());
    
    console.log('Unique vendors found:', vendors.length);
    console.log('Vendors:', JSON.stringify(vendors, null, 2));
    
    res.json({
      status: 'success',
      data: { vendors },
      count: vendors.length
    });
    
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({
      status: 'fail',
      message: error.message
    });
  }
};