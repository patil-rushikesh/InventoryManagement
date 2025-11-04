import type { ObjectId } from "mongodb"

export interface Product {
  _id?: ObjectId
  name: string
  description: string
  category: string
  price: number
  quantity: number
  sku: string
  image?: string
  createdAt: Date
  updatedAt: Date
}

export interface Category {
  _id?: ObjectId
  name: string
  description: string
  createdAt: Date
}
