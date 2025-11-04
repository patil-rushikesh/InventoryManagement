import { getDB } from "@/lib/mongodb"
import type { Product } from "@/lib/models/product"
import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const db = await getDB()
    const searchParams = request.nextUrl.searchParams

    const minPrice = searchParams.get("minPrice")
    const maxPrice = searchParams.get("maxPrice")
    const minStock = searchParams.get("minStock")
    const maxStock = searchParams.get("maxStock")
    const stockStatus = searchParams.get("stockStatus")
    const category = searchParams.get("category")
    const search = searchParams.get("search")

    const filter: any = {}

    if (minPrice || maxPrice) {
      filter.price = {}
      if (minPrice) filter.price.$gte = Number.parseFloat(minPrice)
      if (maxPrice) filter.price.$lte = Number.parseFloat(maxPrice)
    }

    if (minStock || maxStock) {
      filter.quantity = {}
      if (minStock) filter.quantity.$gte = Number.parseInt(minStock)
      if (maxStock) filter.quantity.$lte = Number.parseInt(maxStock)
    }

    if (stockStatus === "low") {
      filter.quantity = { $lt: 10 }
    } else if (stockStatus === "critical") {
      filter.quantity = { $lt: 5 }
    } else if (stockStatus === "adequate") {
      filter.quantity = { $gte: 10 }
    }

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
    return NextResponse.json({ error: "Failed to filter products" }, { status: 500 })
  }
}
