const Sale = require("../models/sale.js");
const Booking = require("../models/booking.js");

// CREATE SALE

exports.createSale = async (req, res) => {
  try {
    const { bookingId, paymentMode, invoiceNumber } = req.body;

    const booking = await Booking.findById(bookingId)
      .populate("car")
      .populate("customer");

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (booking.status !== "delivered") {
      return res.status(400).json({
        message: "Sale allowed only after delivery"
      });
    }

    const existingSale = await Sale.findOne({ booking: bookingId });
    if (existingSale) {
      return res.status(400).json({ message: "Sale already created" });
    }

    const sale = await Sale.create({
      booking: bookingId,
      customer: booking.customer._id,
      car: booking.car._id,
      salePrice: booking.car.onRoadPrice,
      paymentMode,
      invoiceNumber
    });

    res.status(201).json({
      message: "Sale recorded successfully",
      sale
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET SALES

exports.getSales = async (req, res) => {
  try {
    const sales = await Sale.find()
      .populate("customer", "name phone")
      .populate("car", "modelName variant")
      .sort({ saleDate: -1 });

    res.json(sales);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getMonthlyRevenue = async (req, res) => {
  try {
    const revenue = await Sale.aggregate([
      {
        $group: {
          _id: { $month: "$saleDate" },
          total: { $sum: "$salePrice" }
        }
      },
      { $sort: { "_id": 1 } }
    ]);

    // Format month number to month name
    const formatted = revenue.map(r => ({
      month: r._id,
      revenue: r.total
    }));

    res.json(formatted);

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// SALES HISTORY
exports.salesHistory = async (req, res) => {
  try {
    const history = await Sale.find()
      .populate("customer", "name phone email")
      .populate("car", "modelName variant fuelType color onRoadPrice")
      .sort({ saleDate: -1 });
    res.json(history);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

