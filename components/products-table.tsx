"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import Link from "next/link"
import { StockStatusBadge } from "./stock-status-badge"

interface Product {
  _id: string
  name: string
  sku: string
  category: string
  price: number
  quantity: number
}

interface ProductsTableProps {
  products: Product[]
  onDelete: (id: string) => Promise<void>
}

export function ProductsTable({ products, onDelete }: ProductsTableProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this product?")) {
      setDeletingId(id)
      try {
        await onDelete(id)
      } finally {
        setDeletingId(null)
      }
    }
  }

  if (products.length === 0) {
    return (
      <Card className="p-8 text-center">
        <p className="text-muted-foreground">No products found</p>
      </Card>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b bg-muted">
            <th className="px-4 py-3 text-left font-semibold">Name</th>
            <th className="px-4 py-3 text-left font-semibold">SKU</th>
            <th className="px-4 py-3 text-left font-semibold">Category</th>
            <th className="px-4 py-3 text-right font-semibold">Price</th>
            <th className="px-4 py-3 text-right font-semibold">Stock</th>
            <th className="px-4 py-3 text-center font-semibold">Status</th>
            <th className="px-4 py-3 text-right font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product._id} className="border-b hover:bg-muted/50">
              <td className="px-4 py-3">{product.name}</td>
              <td className="px-4 py-3 text-muted-foreground">{product.sku}</td>
              <td className="px-4 py-3">{product.category}</td>
              <td className="px-4 py-3 text-right">${product.price.toFixed(2)}</td>
              <td className="px-4 py-3 text-right font-semibold">{product.quantity}</td>
              <td className="px-4 py-3 text-center">
                <StockStatusBadge quantity={product.quantity} />
              </td>
              <td className="px-4 py-3 text-right space-x-2">
                <Link href={`/products/${product._id}`}>
                  <Button variant="outline" size="sm">
                    Edit
                  </Button>
                </Link>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleDelete(product._id)}
                  disabled={deletingId === product._id}
                >
                  {deletingId === product._id ? "Deleting..." : "Delete"}
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
