const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const projectRoutes = require("./routes/projectRoutes");
const vendorRoutes = require("./routes/vendorRoutes");
const authRoutes = require("./routes/auth-route");
const memberRoutes = require("./routes/memberRoutes");

const app = express();

// ⭐ MIDDLEWARE - Correct order is important!
app.use(cors());
app.use(express.json({ limit: "10mb" })); // Only need this once
app.use(express.urlencoded({ extended: true })); // For form data

// ⭐ DATABASE CONNECTION
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB connected"))
  .catch(err => console.error("❌ MongoDB connection error:", err));

// ⭐ ROUTES
app.use("/api/projects", projectRoutes);
app.use("/api/vendor", vendorRoutes);
app.use("/api/auth", authRoutes); // Changed from "/api" to "/api/auth" for clarity
app.use("/api/members", memberRoutes);

// ⭐ ROOT ROUTE
app.get("/", (req, res) => {
  res.json({ 
    message: "Procurement API Server",
    version: "2.0",
    endpoints: {
      auth: "/api/auth",
      projects: "/api/projects",
      vendor: "/api/vendor",
      members: "/api/members"
    }
  });
});

// ⭐ ERROR HANDLING MIDDLEWARE
app.use((err, req, res, next) => {
  console.error("❌ Server Error:", err.stack);
  res.status(500).json({ 
    error: "Something went wrong!", 
    message: err.message 
  });
});

// ⭐ 404 HANDLER
app.use((req, res) => {
  res.status(404).json({ 
    error: "Route not found",
    path: req.path 
  });
});

// ⭐ START SERVER
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`
  ╔═══════════════════════════════════════╗
  ║   🚀 Server running on port ${PORT}     ║
  ║   📡 Environment: ${process.env.NODE_ENV || 'development'}        ║
  ╚═══════════════════════════════════════╝
  `);
});

module.exports = app;

/* 
===================================================================
CHANGES MADE:
===================================================================

1. ✅ Removed duplicate express.json() middleware
2. ✅ Changed auth route from "/api" to "/api/auth"
3. ✅ Added proper error handling
4. ✅ Added 404 handler
5. ✅ Added root route with API info
6. ✅ Better console logging
7. ✅ Added urlencoded middleware for form data

===================================================================
ENVIRONMENT VARIABLES NEEDED (.env):
===================================================================

PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/procurement_db
JWT_SECRET=your_secret_key_here
JWT_EXPIRE=30d
CORS_ORIGIN=http://localhost:3000

===================================================================
*/