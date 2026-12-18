// routes/saleRoutes.js
const express = require("express");
const router = express.Router();
const { createSale, getSales, getPendingBookings } = require("../controllers/salesController");
const { protect } = require("../Helper/authMiddleware");
const { allowRoles } = require("../Helper/roleMiddleware");

// Employees, Managers and Admins can create sales
router.post("/", protect, allowRoles("employee", "manager", "admin"), createSale);

// Only Managers and Admins can view the full history
router.get("/history", protect, allowRoles("manager", "admin"), getSales);



module.exports = router;