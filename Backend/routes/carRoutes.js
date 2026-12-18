const express = require("express");
const router = express.Router();

const { protect } = require("../Helper/authMiddleware");
const { allowRoles } = require("../Helper/roleMiddleware");
const upload = require("../Middleware/upload");

const {
  addCar,
  getCars,
  getCarById,
  updateCar,
  deleteCar,
  scanCar
} = require("../controllers/carController");

// GET ALL CARS (Public / Logged-in)
router.get("/", getCars);

// GET SINGLE CAR BY ID (Public / Logged-in)
router.get("/:id", getCarById);



// ADD CAR (Manager only)

router.post(
  "/",
  protect,
  allowRoles("manager", "admin"), // admin can also manage everything
  upload.single("image"),
  addCar
);

// UPDATE CAR (Manager only)

router.put(
  "/:id",
  protect,
  allowRoles("manager", "admin"),
  upload.single("image"),
  updateCar
);

// DELETE CAR (Manager only)

router.delete(
  "/:id",
  protect,
  allowRoles("manager", "admin"),
  deleteCar
);

//scan car by barcode (employee/manager/admin)
router.post("/scan", protect, allowRoles("admin", "manager", "employee"), scanCar);



module.exports = router;