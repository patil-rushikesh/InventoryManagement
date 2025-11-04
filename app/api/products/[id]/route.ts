import { getDB } from "@/lib/mongodb"
import type { Product } from "@/lib/models/product"
import { ObjectId } from "mongodb"
import { type NextRequest, NextResponse } from "next/server"

function isValidObjectId(id: string) {
  return ObjectId.isValid(id) && String(new ObjectId(id)) === id;
}

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params
  if (!isValidObjectId(id)) {
    return NextResponse.json({ error: "Invalid product ID" }, { status: 400 })
  }
  try {
    const db = await getDB()
    const product = await db.collection<Product>("products").findOne({ _id: new ObjectId(id) })

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 })
    }

    // Serialize _id to string
    const serialized = { ...product, _id: product._id.toString() }
    return NextResponse.json(serialized)
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch product" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params
  if (!isValidObjectId(id)) {
    return NextResponse.json({ error: "Invalid product ID" }, { status: 400 })
  }
  try {
    const db = await getDB()
    const body = await request.json()

    const result = await db.collection("products").findOneAndUpdate(
      { _id: new ObjectId(id) },
      {
        $set: {
          ...body,
          updatedAt: new Date(),
        },
      },
      { returnDocument: "after" },
    )

    if (!result || !result.value) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 })
    }

    // Serialize _id to string
    const serialized = { ...result.value, _id: result.value._id.toString() }
    return NextResponse.json(serialized)
  } catch (error) {
    return NextResponse.json({ error: "Failed to update product" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params
  if (!isValidObjectId(id)) {
    return NextResponse.json({ error: "Invalid product ID" }, { status: 400 })
  }
  try {
    const db = await getDB()
    const result = await db.collection("products").deleteOne({ _id: new ObjectId(id) })

    if (result.deletedCount === 0) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete product" }, { status: 500 })
  }
}
