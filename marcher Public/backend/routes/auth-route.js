const express = require("express");
const {
  register,
  login
} = require("../controllers/auth.controller");

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.get("/me", async (req, res) => {
  // simple passthrough to controller method if available
  try {
    const authController = require("../controllers/auth.controller");
    if (typeof authController.me === 'function') return authController.me(req, res);
    return res.status(404).json({ message: 'Not implemented' });
  } catch (err) {
    console.error('Error invoking me controller', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
