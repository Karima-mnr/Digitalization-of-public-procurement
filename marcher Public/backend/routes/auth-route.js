// backend/routes/auth-route.js - SUPER SIMPLE VERSION
const express = require("express");
const {
  register,
  login,
  me
} = require("../controllers/auth.controller");
const User = require("../models/user");

const router = express.Router();

// Public routes
router.post("/registerR", register);
router.post("/logiIn", login);
router.get("/me", me);

// SIMPLE VENDOR ROUTES - NO AUTH NEEDED
router.get('/vendors', async (req, res) => {
  try {
    // Simply get all vendors from database
    const vendors = await User.find({ role: 'vendor' })
      .select('-password') // Don't send password
      .sort({ createdAt: -1 }); // Newest first
    
    // Return the data
    res.json(vendors);
  } catch (err) {
    console.error('Error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Toggle vendor status
router.patch('/vendorsS/:id/toggle-status', async (req, res) => {
  try {
    const vendor = await User.findById(req.params.id);
    if (!vendor) {
      return res.status(404).json({ message: 'Vendor not found' });
    }
    
    // Toggle isDeleted status
    vendor.isDeleted = !vendor.isDeleted;
    await vendor.save();
    
    res.json({ 
      success: true, 
      message: `Vendor ${vendor.isDeleted ? 'deactivated' : 'activated'}`,
      isDeleted: vendor.isDeleted 
    });
  } catch (err) {
    console.error('Error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete vendor
router.delete('/vendorsS/:id', async (req, res) => {
  try {
    const vendor = await User.findByIdAndDelete(req.params.id);
    if (!vendor) {
      return res.status(404).json({ message: 'Vendor not found' });
    }
    
    res.json({ success: true, message: 'Vendor deleted' });
  } catch (err) {
    console.error('Error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;