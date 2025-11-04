"use client"

import { useEffect, useState } from "react"
import { useRouter, useParams } from "next/navigation"
import { ProductForm } from "@/components/product-form"

export default function EditProductPage() {
  const router = useRouter()
  const params = useParams()
  const [product, setProduct] = useState(null)
  const [categories, setCategories] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchData()
  }, [params.id])

  const fetchData = async () => {
    try {
      const [productRes, categoriesRes] = await Promise.all([
        fetch(`/api/products/${params.id}`),
        fetch("/api/categories"),
      ])

      if (categoriesRes.ok) {
        const categoriesData = await categoriesRes.json()
        setCategories(categoriesData)
      }

      if (productRes.ok) {
        const productData = await productRes.json()
        setProduct(productData)
        setError(null)
      } else {
        const err = await productRes.json()
        setProduct(null)
        setError(err.error || "Unknown error")
      }
    } catch (error) {
      setError("Failed to fetch product data")
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (data: any) => {
    setIsLoading(true)
    try {
      const res = await fetch(`/api/products/${params.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })

      if (res.ok) {
        router.push("/")
      }
    } catch (error) {
      console.error("Failed to update product:", error)
    } finally {
      setIsLoading(false)
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-background">
        <div className="max-w-2xl mx-auto px-4 py-8">
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Edit Product</h1>
        {product ? (
          <ProductForm onSubmit={handleSubmit} initialData={product} categories={categories} isLoading={isLoading} />
        ) : error ? (
          <div className="flex flex-col items-center gap-4">
            <p className="text-destructive font-semibold">{error === "Invalid product ID" ? "Invalid product ID." : "Product not found."}</p>
            <p className="text-muted-foreground">
              {error === "Invalid product ID"
                ? "The product ID in the URL is invalid. Please check the link or return to the product list."
                : "The product you are trying to edit does not exist or has been deleted."}
            </p>
            <a href="/products">
              <button className="bg-primary text-primary-foreground px-4 py-2 rounded">Back to Products</button>
            </a>
          </div>
        ) : null}
      </div>
    </main>
  )
}
