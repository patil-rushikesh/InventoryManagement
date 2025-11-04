import { getDB } from "@/lib/mongodb"
import type { Product } from "@/lib/models/product"
import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const db = await getDB()
    const searchParams = request.nextUrl.searchParams
    const category = searchParams.get("category")
    const search = searchParams.get("search")

    const filter: any = {}
    if (category) {
      filter.category = category
    }
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { sku: { $regex: search, $options: "i" } },
      ]
    }

    const products = await db.collection<Product>("products").find(filter).toArray()

    return NextResponse.json(products)
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const db = await getDB()
    const body = await request.json()

    const product: Product = {
      name: body.name,
      description: body.description,
      category: body.category,
      price: body.price,
      quantity: body.quantity,
      sku: body.sku,
      image: body.image || "",
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const result = await db.collection("products").insertOne(product)

    return NextResponse.json({ ...product, _id: result.insertedId }, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 })
  }
}
