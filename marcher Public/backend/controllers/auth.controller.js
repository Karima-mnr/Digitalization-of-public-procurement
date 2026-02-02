const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/user");

/* ============ REGISTER ============ */
exports.register = async (req, res) => {
  try {
    const { name, phoneNumber, email, password, name_commerceRegister, role } = req.body;

    if (!name || !phoneNumber || !email || !password || !name_commerceRegister) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      phoneNumber,
      email,
      password: hashedPassword,
      name_commerceRegister,
      role: role || "vendor"
    });

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        role: user.role
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Registration failed" });
  }
};

/* ============ LOGIN ============ */
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user)
      return res.status(400).json({ message: "Invalid email or password" });

    if (user.isDeleted)
      return res.status(403).json({ message: "Your account has been deactivated by Admin." });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(400).json({ message: "Invalid email or password" });

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        role: user.role,
        isDeleted: user.isDeleted
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Login failed" });
  }
};

/* ============ GET CURRENT USER ============ */
exports.me = async (req, res) => {
  try {
    const authHeader = req.headers.authorization || req.headers.Authorization;
    if (!authHeader) return res.status(401).json({ message: 'No token provided' });

    const token = authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : authHeader;

    let payload;
    try {
      payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      return res.status(401).json({ message: 'Invalid or expired token' });
    }

    const user = await User.findById(payload.id).select('name email phoneNumber role isDeleted');
    if (!user) return res.status(404).json({ message: 'User not found' });

    res.json({
      id: user._id,
      name: user.name,
      email: user.email,
      phoneNumber: user.phoneNumber || '',
      role: user.role,
      isDeleted: user.isDeleted
    });
  } catch (err) {
    console.error('Error in me controller', err);
    res.status(500).json({ message: 'Failed to fetch user' });
  }
};
// backend/controllers/userController.js
exports.getVendors = async (req, res) => {
  try {
    const vendors = await User.find({ role: 'vendor' })
      .select('name email phoneNumber name_commerceRegister role isDeleted createdAt')
      .sort({ createdAt: -1 });
    
    res.json(vendors);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching vendors' });
  }
};

exports.toggleVendorStatus = async (req, res) => {
  try {
    const vendor = await User.findById(req.params.id);
    if (!vendor) return res.status(404).json({ message: 'Vendor not found' });
    
    vendor.isDeleted = !vendor.isDeleted;
    await vendor.save();
    
    res.json({ message: 'Status updated successfully', isDeleted: vendor.isDeleted });
  } catch (err) {
    res.status(500).json({ message: 'Error updating vendor status' });
  }
};

