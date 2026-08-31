import { Link } from "react-router-dom"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { formatPrice } from "@/lib/utils"
import type { Product } from "@/lib/supabase"

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link to={`/product/${product.id}`} className="group block">
      <Card className="h-full overflow-hidden transition-shadow hover:shadow-md">
        <div className="aspect-square w-full overflow-hidden bg-muted">
          <img
            src={product.image_url}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            onError={(e) => {
              e.currentTarget.src =
                "https://placehold.co/600x600?text=Rasm+yo'q"
            }}
          />
        </div>
        <CardContent className="p-4">
          <h3 className="line-clamp-2 font-medium leading-snug">
            {product.name}
          </h3>
        </CardContent>
        <CardFooter className="p-4 pt-0">
          <span className="text-lg font-bold">
            {formatPrice(product.price)}
          </span>
        </CardFooter>
      </Card>
    </Link>
  )
}
