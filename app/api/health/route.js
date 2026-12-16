import mongoose from "mongoose";
import { connectDB } from "../../lib/mongodb";

export async function GET() {
  try {
    await connectDB();
    const readyState = mongoose.connection.readyState;
    if (readyState !== 1) {
      return Response.json(
        { status: "error", database: "disconnected", readyState },
        { status: 503 }
      );
    }
    return Response.json({
      status: "ok",
      database: "connected",
      readyState,
    });
  } catch (error) {
    console.error(error);
    return Response.json(
      { status: "error", database: "disconnected", error: error.message },
      { status: 500 }
    );
  }
}
