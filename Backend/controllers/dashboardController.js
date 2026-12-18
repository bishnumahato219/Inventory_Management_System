const Booking = require("../models/booking");
const Car = require("../models/car");
const User = require("../models/user");
const Supplier = require("../models/supplier");

exports.getDashboardStats = async (req, res) => {
  try {
    // 1. Calculate Revenue & Sales
    const salesSummary = await Booking.aggregate([
      { $match: { status: "delivered" } },
      {
        $lookup: {
          from: "cars",
          localField: "car",
          foreignField: "_id",
          as: "carData"
        }
      },
      { $unwind: "$carData" },
      { $group: { _id: null, total: { $sum: "$carData.onRoadPrice" }, count: { $sum: 1 } } }
    ]);

    // 2. Sales by Model
    const modelDistribution = await Booking.aggregate([
      { $match: { status: "delivered" } },
      {
        $lookup: {
          from: "cars",
          localField: "car",
          foreignField: "_id",
          as: "carDetails"
        }
      },
      { $unwind: "$carDetails" },
      { 
        $group: { 
          _id: "$carDetails.modelName", 
          salesCount: { $sum: 1 },
          revenue: { $sum: "$carDetails.onRoadPrice" }
        } 
      },
      { 
        $project: { 
          model: "$_id", 
          sales: "$salesCount",
          revenue: 1,
          _id: 0 
        } 
      },
      { $sort: { sales: -1 } }
    ]);

    // 3. Revenue Trends (Monthly Performance)
    const monthlyRevenue = await Booking.aggregate([
      { $match: { status: "delivered" } },
      {
        $lookup: {
          from: "cars",
          localField: "car",
          foreignField: "_id",
          as: "carDetails"
        }
      },
      { $unwind: "$carDetails" },
      {
        $group: {
          _id: { $dateToString: { format: "%b %Y", date: "$updatedAt" } },
          amount: { $sum: "$carDetails.onRoadPrice" },
          units: { $sum: 1 }
        }
      },
      { $project: { month: "$_id", amount: 1, units: 1, _id: 0 } },
      { $sort: { month: 1 } }
    ]);

    // 4. Fuel Distribution across delivered bookings
    const fuelDistribution = await Booking.aggregate([
      { $match: { status: "delivered" } },
      {
        $lookup: {
          from: "cars",
          localField: "car",
          foreignField: "_id",
          as: "carDetails"
        }
      },
      { $unwind: "$carDetails" },
      { $group: { _id: "$carDetails.fuelType", value: { $sum: 1 } } },
      { $project: { name: "$_id", value: 1, _id: 0 } }
    ]);

    // 5. Inventory, Bookings & Entity Counts
    const [
      totalCars,
      outOfStockCount,
      stockAgg,
      lowStock,
      recentCars,
      totalUsers,
      totalSuppliers,
      pendingBookings,
      confirmedBookings,
      cancelledBookings,
      recentBookings
    ] = await Promise.all([
      Car.countDocuments(),
      Car.countDocuments({ stock: { $lte: 0 } }),
      Car.aggregate([{ $group: { _id: null, units: { $sum: "$stock" } } }]),
      Car.find({ stock: { $lt: 5 } }).sort({ stock: 1 }),
      Car.find().sort({ createdAt: -1 }).limit(6),
      User.countDocuments(),
      Supplier.countDocuments(),
      Booking.countDocuments({ status: "pending" }),
      Booking.countDocuments({ status: "confirmed" }),
      Booking.countDocuments({ status: "cancelled" }),
      Booking.find()
        .populate("customer", "name phone email")
        .populate("car", "modelName variant onRoadPrice")
        .sort({ createdAt: -1 })
        .limit(5)
    ]);

    res.json({
      totalRevenue: salesSummary[0]?.total || 0,
      totalSales: salesSummary[0]?.count || 0,
      totalCars,
      totalStockUnits: stockAgg[0]?.units || 0,
      outOfStockCount,
      totalUsers,
      totalSuppliers,
      pendingBookings,
      confirmedBookings,
      cancelledBookings,
      recentCars,
      recentBookings,
      lowStock,
      fuelDistribution,
      monthlyRevenue: monthlyRevenue.length > 0 ? monthlyRevenue : [{ month: "No Data", amount: 0, units: 0 }],
      modelDistribution: modelDistribution.length > 0 ? modelDistribution : [{ model: "No Sales", sales: 0, revenue: 0 }] 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};