const Car = require("../models/car");
const StockLog = require("../models/stockLog");
const fs = require("fs");
const path = require("path");


// SKU GENERATOR

const generateSKU = (car) => {
  const model = car.modelName.substring(0, 3).toUpperCase();
  const variant = car.variant.substring(0, 2).toUpperCase();
  const color = car.color.substring(0, 2).toUpperCase();
  const year = new Date().getFullYear();
  const random = Math.floor(100 + Math.random() * 900);

  return `${model}-${variant}-${color}-${year}-${random}`;
};

// GET ALL CARS 
exports.getCars = async (req, res) => {
  try {
    const cars = await Car.find().sort({ createdAt: -1 });
    res.json(cars);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET SINGLE CAR BY ID
exports.getCarById = async (req, res) => {
  try {
    const car = await Car.findById(req.params.id);
    if (!car) {
      return res.status(404).json({ message: "Car not found" });
    }
    res.json(car);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ADD CAR (WITH SKU + BARCODE)

exports.addCar = async (req, res) => {
  try {
    const sku = generateSKU(req.body);
    const barcode = sku; // Simple approach (barcode = SKU)
    const stock = Number(req.body.stock) || 0;

    const car = await Car.create({
      ...req.body,
      stock,
      status: stock > 0 ? "available" : "out_of_stock",
      sku,
      barcode,
      image: req.file
        ? `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`
        : null
    });

    res.status(201).json(car);
  } catch (error) {
    res.status(400).json({ message: error.message, error: error.message });
  }
};

// UPDATE CAR (SKU WILL NOT CHANGE)

exports.updateCar = async (req, res) => {
  try {
    const car = await Car.findById(req.params.id);
    if (!car) return res.status(404).json({ message: "Car not found" });

    const nextStock =
      req.body.stock !== undefined ? Number(req.body.stock) : car.stock;

    const updateData = {
      modelName: req.body.modelName || car.modelName,
      variant: req.body.variant || car.variant,
      fuelType: req.body.fuelType || car.fuelType,
      color: req.body.color || car.color,
      exShowroomPrice:
        req.body.exShowroomPrice !== undefined
          ? Number(req.body.exShowroomPrice)
          : car.exShowroomPrice,
      onRoadPrice:
        req.body.onRoadPrice !== undefined
          ? Number(req.body.onRoadPrice)
          : car.onRoadPrice,
      stock: nextStock,
      status: nextStock > 0 ? "available" : "out_of_stock",
    };

    Object.assign(car, updateData);

    // Image update (safe delete old local image if present)
    if (req.file) {
      if (car.image && car.image.startsWith("uploads/")) {
        const oldPath = path.join(__dirname, "..", car.image);
        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }
      car.image = `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`;
    }

    await car.save();
    res.json(car);

  } catch (error) {
    console.error("Update Error:", error.message);
    res.status(500).json({ error: error.message });
  }
};

// DELETE CAR (SAFE VERSION)

exports.deleteCar = async (req, res) => {
  try {
    const car = await Car.findById(req.params.id);
    if (!car) return res.status(404).json({ message: "Car not found" });

    if (car.image && car.image.startsWith("uploads/")) {
      const imgPath = path.join(__dirname, "..", car.image);
      if (fs.existsSync(imgPath)) {
        fs.unlinkSync(imgPath);
      }
    }

    await car.deleteOne();
    res.json({ message: "Car deleted successfully" });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


  //  SCAN CAR BY BARCODE (STOCK REDUCE)
  
exports.scanCar = async (req, res) => {
  try {
    const { barcode } = req.body;

    const car = await Car.findOne({ barcode });

    if (!car) {
      return res.status(404).json({ message: "Car not found" });
    }

    if (car.stock <= 0) {
      return res.status(400).json({ message: "Out of stock" });
    }

    car.stock -= 1;
    if (car.stock <= 0) {
      car.status = "out_of_stock";
    }
    await car.save();

    await StockLog.create({
      itemType: "car",
      itemId: car._id,
      action: "OUT",
      quantity: 1,
      reason: "Barcode scan stock out",
      performedBy: req.user.id
    });

    res.json({
      message: "Stock updated successfully",
      car
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};