"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import Link from "next/link"
import { ProductsTable } from "@/components/products-table"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts"
import { AdvancedFilters } from "@/components/advanced-filters"

export default function Home() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("")
  const [advancedFilters, setAdvancedFilters] = useState({
    minPrice: null,
    maxPrice: null,
    minStock: null,
    maxStock: null,
    stockStatus: "",
  })

  useEffect(() => {
    fetchData()
  }, [search, selectedCategory, advancedFilters])

  const fetchData = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (search) params.append("search", search)
      if (selectedCategory) params.append("category", selectedCategory)
      if (advancedFilters.minPrice !== null) params.append("minPrice", advancedFilters.minPrice.toString())
      if (advancedFilters.maxPrice !== null) params.append("maxPrice", advancedFilters.maxPrice.toString())
      if (advancedFilters.minStock !== null) params.append("minStock", advancedFilters.minStock.toString())
      if (advancedFilters.maxStock !== null) params.append("maxStock", advancedFilters.maxStock.toString())
      if (advancedFilters.stockStatus) params.append("stockStatus", advancedFilters.stockStatus)

      const endpoint = Object.values(advancedFilters).some((v) => v !== null && v !== "")
        ? `/api/products/filter?${params}`
        : `/api/products?${params}`

      const [productsRes, categoriesRes] = await Promise.all([fetch(endpoint), fetch("/api/categories")])

      if (productsRes.ok && categoriesRes.ok) {
        const productsData = await productsRes.json()
        const categoriesData = await categoriesRes.json()
        setProducts(productsData)
        setCategories(categoriesData)
      }
    } catch (error) {
      console.error("Failed to fetch data:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/products/${id}`, { method: "DELETE" })
      if (res.ok) {
        setProducts(products.filter((p: any) => p._id !== id))
      }
    } catch (error) {
      console.error("Failed to delete product:", error)
    }
  }

  const totalValue = products.reduce((sum: number, p: any) => sum + p.price * p.quantity, 0)
  const lowStockCount = products.filter((p: any) => p.quantity < 10).length
  const totalProducts = products.length
  const totalCategories = categories.length

  const categoryData = categories.map((cat: any) => ({
    name: cat.name,
    value: products.filter((p: any) => p.category === cat.name).length,
  }))

  const stockStatusData = [
    { name: "In Stock", value: products.filter((p: any) => p.quantity >= 10).length },
    { name: "Low Stock", value: lowStockCount },
  ]

  const COLORS = ["#3b82f6", "#ef4444"]

  return (
    <main className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-foreground mb-2">Inventory Dashboard</h1>
            <p className="text-muted-foreground">Manage your products and stock levels</p>
          </div>
          <div className="flex gap-2">
            <Link href="/admin">
              <Button variant="outline">Admin Dashboard</Button>
            </Link>
            <Link href="/products/new">
              <Button className="bg-primary hover:bg-primary/90">Add Product</Button>
            </Link>
          </div>
        </div>

        {/* Search and Filter */}
        <Card className="p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Search</label>
              <Input placeholder="Search by name, SKU..." value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Category</label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground"
              >
                <option value="">All Categories</option>
                {categories.map((cat: any) => (
                  <option key={cat._id} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </Card>

        <AdvancedFilters onFiltersChange={setAdvancedFilters} categories={categories} />

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="p-6">
            <p className="text-muted-foreground text-sm">Total Products</p>
            <p className="text-3xl font-bold text-primary">{totalProducts}</p>
          </Card>
          <Card className="p-6">
            <p className="text-muted-foreground text-sm">Total Value</p>
            <p className="text-3xl font-bold text-accent">${totalValue.toFixed(2)}</p>
          </Card>
          <Card className="p-6">
            <p className="text-muted-foreground text-sm">Low Stock</p>
            <p className="text-3xl font-bold text-destructive">{lowStockCount}</p>
          </Card>
          <Card className="p-6">
            <p className="text-muted-foreground text-sm">Categories</p>
            <p className="text-3xl font-bold text-secondary">{totalCategories}</p>
          </Card>
        </div>

        {/* Charts */}
        {!loading && products.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            <Card className="p-6">
              <h2 className="text-lg font-semibold mb-4">Products by Category</h2>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={categoryData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            </Card>

            <Card className="p-6">
              <h2 className="text-lg font-semibold mb-4">Stock Status</h2>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={stockStatusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {COLORS.map((color, index) => (
                      <Cell key={`cell-${index}`} fill={color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </Card>
          </div>
        )}

        {/* Products Table */}
        {loading ? (
          <Card className="p-8 text-center">
            <p className="text-muted-foreground">Loading products...</p>
          </Card>
        ) : (
          <ProductsTable products={products} onDelete={handleDelete} />
        )}
      </div>
    </main>
  )
}
