import Customer from "../../models/Customer";
import Product from "../../models/Product";
import Purchase from "../../models/Purchase";
import Sale from "../../models/Sale";
import Supplier from "../../models/Supplier";
import { connectDB } from "../../lib/mongodb";

async function sumTotal(Model, match = {}) {
  const result = await Model.aggregate([
    { $match: match },
    { $group: { _id: null, total: { $sum: "$total" } } },
  ]).exec();
  return result[0]?.total || 0;
}

export async function GET() {
  try {
    await connectDB();

    const [
      totalPurchase,
      totalSale,
      totalUdhar,
      totalCustomers,
      totalSuppliers,
      products,
      recentPurchases,
      recentSales,
    ] = await Promise.all([
      sumTotal(Purchase),
      sumTotal(Sale),
      sumTotal(Sale, { status: "Pending" }),
      Customer.countDocuments().exec(),
      Supplier.countDocuments().exec(),
      Product.find({}).sort({ createdAt: -1 }).exec(),
      Purchase.find({}).sort({ createdAt: -1 }).limit(5).exec(),
      Sale.find({}).sort({ createdAt: -1 }).limit(5).exec(),
    ]);

    return Response.json({
      totalPurchase,
      totalSale,
      totalMunafa: totalSale - totalPurchase,
      totalUdhar,
      totalCustomers,
      totalSuppliers,
      totalProducts: products.length,
      products,
      recentPurchases,
      recentSales,
    });
  } catch (error) {
    console.error(error);
    return Response.json(
      { error: error.message || "Server error" },
      { status: 500 }
    );
  }
}
