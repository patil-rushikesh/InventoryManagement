"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts"
import Link from "next/link"

interface AnalyticsData {
  totalProducts: number
  totalCategories: number
  totalInventoryValue: number
  lowStockCount: number
  avgProductPrice: number
  totalQuantityInStock: number
}

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null)
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAnalyticsData()
  }, [])

  const fetchAnalyticsData = async () => {
    try {
      const [productsRes, categoriesRes] = await Promise.all([fetch("/api/products"), fetch("/api/categories")])

      if (productsRes.ok && categoriesRes.ok) {
        const productsData = await productsRes.json()
        const categoriesData = await categoriesRes.json()

        setProducts(productsData)
        setCategories(categoriesData)

        // Calculate analytics
        const totalValue = productsData.reduce((sum: number, p: any) => sum + p.price * p.quantity, 0)
        const lowStock = productsData.filter((p: any) => p.quantity < 10).length
        const avgPrice =
          productsData.length > 0
            ? productsData.reduce((sum: number, p: any) => sum + p.price, 0) / productsData.length
            : 0
        const totalQty = productsData.reduce((sum: number, p: any) => sum + p.quantity, 0)

        setAnalytics({
          totalProducts: productsData.length,
          totalCategories: categoriesData.length,
          totalInventoryValue: totalValue,
          lowStockCount: lowStock,
          avgProductPrice: avgPrice,
          totalQuantityInStock: totalQty,
        })
      }
    } catch (error) {
      console.error("Failed to fetch analytics:", error)
    } finally {
      setLoading(false)
    }
  }

  // Prepare data for top products by value
  const topProductsByValue = products
    .sort((a: any, b: any) => b.price * b.quantity - a.price * a.quantity)
    .slice(0, 10)
    .map((p: any) => ({
      name: p.name,
      value: (p.price * p.quantity).toFixed(2),
    }))

  // Prepare data for category distribution
  const categoryDistribution = categories
    .map((cat: any) => ({
      name: cat.name,
      value: products.filter((p: any) => p.category === cat.name).length,
      totalValue: products
        .filter((p: any) => p.category === cat.name)
        .reduce((sum: number, p: any) => sum + p.price * p.quantity, 0),
    }))
    .sort((a: any, b: any) => b.totalValue - a.totalValue)

  // Prepare data for price distribution
  const priceRanges = [
    { range: "$0-50", count: products.filter((p: any) => p.price < 50).length },
    { range: "$50-100", count: products.filter((p: any) => p.price >= 50 && p.price < 100).length },
    { range: "$100-500", count: products.filter((p: any) => p.price >= 100 && p.price < 500).length },
    { range: "$500+", count: products.filter((p: any) => p.price >= 500).length },
  ]

  // Prepare data for stock distribution
  const stockDistribution = [
    { range: "0-10 units", count: products.filter((p: any) => p.quantity < 10).length },
    { range: "10-50 units", count: products.filter((p: any) => p.quantity >= 10 && p.quantity < 50).length },
    { range: "50-100 units", count: products.filter((p: any) => p.quantity >= 50 && p.quantity < 100).length },
    { range: "100+ units", count: products.filter((p: any) => p.quantity >= 100).length },
  ]

  const COLORS = ["#3b82f6", "#8b5cf6", "#ec4899", "#f59e0b"]

  if (loading || !analytics) {
    return (
      <main className="min-h-screen bg-background">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <Card className="p-8 text-center">
            <p className="text-muted-foreground">Loading analytics...</p>
          </Card>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-foreground mb-2">Admin Dashboard</h1>
            <p className="text-muted-foreground">Comprehensive inventory analytics and insights</p>
          </div>
          <Link href="/">
            <Button variant="outline">Back to Products</Button>
          </Link>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4 mb-8">
          <Card className="p-6">
            <p className="text-muted-foreground text-xs font-medium">TOTAL PRODUCTS</p>
            <p className="text-2xl font-bold text-primary mt-2">{analytics.totalProducts}</p>
          </Card>
          <Card className="p-6">
            <p className="text-muted-foreground text-xs font-medium">CATEGORIES</p>
            <p className="text-2xl font-bold text-secondary mt-2">{analytics.totalCategories}</p>
          </Card>
          <Card className="p-6">
            <p className="text-muted-foreground text-xs font-medium">TOTAL INVENTORY VALUE</p>
            <p className="text-2xl font-bold text-accent mt-2">${analytics.totalInventoryValue.toFixed(2)}</p>
          </Card>
          <Card className="p-6">
            <p className="text-muted-foreground text-xs font-medium">LOW STOCK ALERTS</p>
            <p className="text-2xl font-bold text-destructive mt-2">{analytics.lowStockCount}</p>
          </Card>
          <Card className="p-6">
            <p className="text-muted-foreground text-xs font-medium">AVG PRICE</p>
            <p className="text-2xl font-bold text-primary mt-2">${analytics.avgProductPrice.toFixed(2)}</p>
          </Card>
          <Card className="p-6">
            <p className="text-muted-foreground text-xs font-medium">TOTAL UNITS</p>
            <p className="text-2xl font-bold text-secondary mt-2">{analytics.totalQuantityInStock}</p>
          </Card>
        </div>

        {/* Charts Row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">Top 10 Products by Value</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={topProductsByValue}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} interval={0} tick={{ fontSize: 12 }} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </Card>

          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">Category Distribution</h2>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={categoryDistribution}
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

        {/* Charts Row 2 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">Price Distribution</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={priceRanges}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="range" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#8b5cf6" />
              </BarChart>
            </ResponsiveContainer>
          </Card>

          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">Stock Distribution</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={stockDistribution}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="range" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#ec4899" />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </div>

        {/* Category Details Table */}
        <Card className="p-6">
          <h2 className="text-lg font-semibold mb-4">Category Performance</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted">
                  <th className="px-4 py-3 text-left font-semibold">Category</th>
                  <th className="px-4 py-3 text-right font-semibold">Products</th>
                  <th className="px-4 py-3 text-right font-semibold">Total Value</th>
                  <th className="px-4 py-3 text-right font-semibold">% of Total</th>
                </tr>
              </thead>
              <tbody>
                {categoryDistribution.map((cat) => (
                  <tr key={cat.name} className="border-b hover:bg-muted/50">
                    <td className="px-4 py-3">{cat.name}</td>
                    <td className="px-4 py-3 text-right">{cat.value}</td>
                    <td className="px-4 py-3 text-right">${cat.totalValue.toFixed(2)}</td>
                    <td className="px-4 py-3 text-right">
                      {((cat.totalValue / analytics.totalInventoryValue) * 100).toFixed(1)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </main>
  )
}
