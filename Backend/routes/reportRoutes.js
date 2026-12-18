const express = require("express");
const router = express.Router();

const { protect } = require("../Helper/authMiddleware");
const { allowRoles } = require("../Helper/roleMiddleware");

// Controller se functions import karein
const { 
  dashboardSummary, 
  monthlySalesReport, 
  bestSellingCars,
  getDashboardStats,
  getEmployeeReport
} = require("../controllers/reportController");

// Admin & Manager endpoints
router.get("/admin", protect, allowRoles("admin"), dashboardSummary);
router.get("/dashboard", protect, allowRoles("manager", "admin"), getDashboardStats);
router.get("/summary", protect, allowRoles("manager", "admin"), dashboardSummary);
router.get("/monthly-sales", protect, allowRoles("manager", "admin"), monthlySalesReport);
router.get("/best-selling", protect, allowRoles("manager", "admin"), bestSellingCars);

// Employee monthly & yearly report
router.get("/employee", protect, allowRoles("employee", "manager", "admin"), getEmployeeReport);

module.exports = router;