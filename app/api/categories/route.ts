import { getDB } from "@/lib/mongodb"
import type { Category } from "@/lib/models/product"
import { type NextRequest, NextResponse } from "next/server"

export async function GET() {
  try {
    const db = await getDB()
    const categories = await db.collection<Category>("categories").find({}).toArray()

    return NextResponse.json(categories)
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch categories" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const db = await getDB()
    const body = await request.json()

    const category: Category = {
      name: body.name,
      description: body.description || "",
      createdAt: new Date(),
    }

    const result = await db.collection("categories").insertOne(category)

    return NextResponse.json({ ...category, _id: result.insertedId }, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Failed to create category" }, { status: 500 })
  }
}
