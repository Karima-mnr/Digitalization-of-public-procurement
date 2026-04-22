const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
const fs = require("fs");
require("dotenv").config();
const { generateCahierCharges } = require('./services/cahierChargesFiller');

const projectRoutes = require("./routes/projectRoutes");
const vendorRoutes = require("./routes/vendorRoutes");
const authRoutes = require("./routes/auth-route");
const memberRoutes = require("./routes/memberRoutes");

const app = express();

// ⭐ MIDDLEWARE - Correct order is important!
app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// ⭐ DATABASE CONNECTION
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB connected"))
  .catch(err => console.error("❌ MongoDB connection error:", err));

// ⭐ ROUTES
app.use("/api/projects", projectRoutes);
app.use("/api/vendor", vendorRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/members", memberRoutes);

// ⭐ CAHIER DE CHARGES PDF GENERATION ENDPOINT (DYNAMIC)
app.get('/api/cahier-charge/:projectId', async (req, res) => {
  try {
    const { projectId } = req.params;
    const { lang = 'fr' } = req.query;
    
    const Project = require('./models/Project');
    const project = await Project.findById(projectId);
    
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    const pdfBuffer = await generateCahierCharges(project, lang);
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=Cahier_Charges_${project.projectName.replace(/\s/g, '_')}_${lang.toUpperCase()}.pdf`);
    res.send(pdfBuffer);
  } catch (error) {
    console.error('PDF generation error:', error);
    res.status(500).json({ error: 'Failed to generate PDF', details: error.message });
  }
});
// ⭐ ROOT ROUTE
app.get("/", (req, res) => {
  res.json({ 
    message: "Procurement API Server",
    version: "2.0",
    endpoints: {
      auth: "/api/auth",
      projects: "/api/projects",
      vendor: "/api/vendor",
      members: "/api/members",
      cahierCharge: "/api/cahier-charge/:projectId?lang=fr|ar|en"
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
  ║   📄 PDF endpoint: /api/cahier-charge/:projectId ║
  ║   🌐 Languages: fr, ar, en            ║
  ╚═══════════════════════════════════════╝
  `);
});

module.exports = app;