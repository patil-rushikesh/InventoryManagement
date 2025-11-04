"use client"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useState } from "react"

interface AdvancedFiltersProps {
  onFiltersChange: (filters: any) => void
  categories: any[]
}

export function AdvancedFilters({ onFiltersChange, categories }: AdvancedFiltersProps) {
  const [minPrice, setMinPrice] = useState("")
  const [maxPrice, setMaxPrice] = useState("")
  const [minStock, setMinStock] = useState("")
  const [maxStock, setMaxStock] = useState("")
  const [stockStatus, setStockStatus] = useState("")

  const handleApplyFilters = () => {
    onFiltersChange({
      minPrice: minPrice ? Number.parseFloat(minPrice) : null,
      maxPrice: maxPrice ? Number.parseFloat(maxPrice) : null,
      minStock: minStock ? Number.parseInt(minStock) : null,
      maxStock: maxStock ? Number.parseInt(maxStock) : null,
      stockStatus,
    })
  }

  const handleReset = () => {
    setMinPrice("")
    setMaxPrice("")
    setMinStock("")
    setMaxStock("")
    setStockStatus("")
    onFiltersChange({
      minPrice: null,
      maxPrice: null,
      minStock: null,
      maxStock: null,
      stockStatus: "",
    })
  }

  return (
    <Card className="p-6 mb-8">
      <h3 className="text-lg font-semibold mb-4">Advanced Filters</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <div>
          <Label htmlFor="minPrice">Min Price</Label>
          <Input
            id="minPrice"
            type="number"
            step="0.01"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder="0.00"
          />
        </div>
        <div>
          <Label htmlFor="maxPrice">Max Price</Label>
          <Input
            id="maxPrice"
            type="number"
            step="0.01"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="999.99"
          />
        </div>
        <div>
          <Label htmlFor="minStock">Min Stock</Label>
          <Input
            id="minStock"
            type="number"
            value={minStock}
            onChange={(e) => setMinStock(e.target.value)}
            placeholder="0"
          />
        </div>
        <div>
          <Label htmlFor="maxStock">Max Stock</Label>
          <Input
            id="maxStock"
            type="number"
            value={maxStock}
            onChange={(e) => setMaxStock(e.target.value)}
            placeholder="1000"
          />
        </div>
        <div>
          <Label htmlFor="stockStatus">Stock Status</Label>
          <select
            id="stockStatus"
            value={stockStatus}
            onChange={(e) => setStockStatus(e.target.value)}
            className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground"
          >
            <option value="">All</option>
            <option value="low">Low Stock (&lt; 10)</option>
            <option value="critical">Critical (&lt; 5)</option>
            <option value="adequate">Adequate (&gt;= 10)</option>
          </select>
        </div>
      </div>
      <div className="flex gap-2 mt-4">
        <Button onClick={handleApplyFilters} className="bg-primary hover:bg-primary/90">
          Apply Filters
        </Button>
        <Button onClick={handleReset} variant="outline">
          Reset
        </Button>
      </div>
    </Card>
  )
}
