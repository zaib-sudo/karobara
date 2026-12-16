import mongoose from "mongoose";
import { connectDB } from "./mongodb";

// Sab resources ke liye aik jaisa CRUD.
// Har route file is factory se GET/POST/PUT/DELETE bana leti hai.
function errorResponse(error) {
  console.error(error);
  const status =
    error?.name === "ValidationError" || error?.name === "CastError"
      ? 400
      : 500;
  return Response.json(
    { error: error?.message || "Server error" },
    { status }
  );
}

function pickFields(body, fields) {
  const data = {};
  for (const field of fields) {
    if (body && Object.prototype.hasOwnProperty.call(body, field)) {
      data[field] = body[field];
    }
  }
  return data;
}

export function createCrudHandlers(Model, fields, sort = { createdAt: -1 }, hooks = {}) {
  async function GET() {
    try {
      await connectDB();
      const docs = await Model.find({}).sort(sort).exec();
      return Response.json(docs);
    } catch (error) {
      return errorResponse(error);
    }
  }

  async function POST(request) {
    try {
      await connectDB();
      const body = await request.json().catch(() => ({}));
      const doc = await Model.create(pickFields(body, fields));
      return Response.json(doc, { status: 201 });
    } catch (error) {
      return errorResponse(error);
    }
  }

  async function PUT(request) {
    try {
      await connectDB();
      const body = await request.json().catch(() => ({}));
      const id = body.id || body._id;
      if (!id || !mongoose.isValidObjectId(id)) {
        return Response.json({ error: "Sahi id nahi mili" }, { status: 400 });
      }
      const existing = await Model.findById(id).exec();
      if (!existing) {
        return Response.json({ error: "Record nahi mila" }, { status: 404 });
      }
      const data = pickFields(body, fields);
      if (hooks.beforeUpdate) {
        await hooks.beforeUpdate(existing, data);
      }
      const doc = await Model.findByIdAndUpdate(id, data, {
        new: true,
        runValidators: true,
      }).exec();
      return Response.json(doc);
    } catch (error) {
      return errorResponse(error);
    }
  }

  async function DELETE(request) {
    try {
      await connectDB();
      const { searchParams } = new URL(request.url);
      const id = searchParams.get("id");
      if (!id || !mongoose.isValidObjectId(id)) {
        return Response.json({ error: "Sahi id nahi mili" }, { status: 400 });
      }
      const doc = await Model.findByIdAndDelete(id).exec();
      if (!doc) {
        return Response.json({ error: "Record nahi mila" }, { status: 404 });
      }
      return Response.json({ message: "Delete ho gaya", id: doc._id });
    } catch (error) {
      return errorResponse(error);
    }
  }

  return { GET, POST, PUT, DELETE };
}
