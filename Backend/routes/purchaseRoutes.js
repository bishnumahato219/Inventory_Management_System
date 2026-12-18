const express = require("express");
const router = express.Router();
const { protect } = require("../Helper/authMiddleware");
const { allowRoles } = require("../Helper/roleMiddleware");
const { 
  createPurchase, 
  receivePurchase, 
  getPurchases // Import this
} = require("../controllers/purchaseController");

// Add the GET route here
router.get("/", protect, allowRoles("admin", "manager"), getPurchases);
router.post("/", protect, allowRoles("manager", "admin"), createPurchase);
router.put("/:id/receive", protect, allowRoles("manager", "admin"), receivePurchase);

module.exports = router;