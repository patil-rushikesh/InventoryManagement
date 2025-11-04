import { Badge } from "@/components/ui/badge"

interface StockStatusBadgeProps {
  quantity: number
}

export function StockStatusBadge({ quantity }: StockStatusBadgeProps) {
  if (quantity < 5) {
    return <Badge className="bg-destructive text-destructive-foreground">Critical</Badge>
  }
  if (quantity < 10) {
    return <Badge className="bg-yellow-500 text-white">Low</Badge>
  }
  return <Badge className="bg-green-600 text-white">In Stock</Badge>
}
