import { useEffect, useState } from "react"
import { Link, useParams } from "react-router-dom"
import { toast } from "sonner"
import { ArrowLeft, ShoppingCart } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { getProduct } from "@/lib/api"
import { useCart } from "@/context/CartContext"
import { formatPrice } from "@/lib/utils"
import type { Product } from "@/lib/supabase"

export default function ProductPage() {
  const { id } = useParams<{ id: string }>()
  const { addItem } = useCart()
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) return
    setLoading(true)
    getProduct(id)
      .then(setProduct)
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return (
      <div className="grid gap-8 md:grid-cols-2">
        <Skeleton className="aspect-square w-full" />
        <div className="space-y-4">
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="h-6 w-1/3" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-10 w-40" />
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="py-20 text-center">
        <p className="text-muted-foreground">Mahsulot topilmadi.</p>
        <Button variant="link" asChild>
          <Link to="/">Bosh sahifaga qaytish</Link>
        </Button>
      </div>
    )
  }

  function handleAdd() {
    addItem(product!)
    toast.success("Savatchaga qo'shildi", { description: product!.name })
  }

  return (
    <div className="space-y-6">
      <Button variant="ghost" asChild className="-ml-3">
        <Link to="/">
          <ArrowLeft className="h-4 w-4" />
          Orqaga
        </Link>
      </Button>

      <div className="grid gap-8 md:grid-cols-2">
        <div className="overflow-hidden rounded-lg border bg-muted">
          <img
            src={product.image_url}
            alt={product.name}
            className="aspect-square w-full object-cover"
            onError={(e) => {
              e.currentTarget.src =
                "https://placehold.co/600x600?text=Rasm+yo'q"
            }}
          />
        </div>

        <div className="flex flex-col gap-4">
          <h1 className="text-3xl font-bold tracking-tight">{product.name}</h1>
          <p className="text-2xl font-bold text-primary">
            {formatPrice(product.price)}
          </p>
          <div>
            <h2 className="mb-1 text-sm font-semibold uppercase text-muted-foreground">
              Tavsif
            </h2>
            <p className="whitespace-pre-line leading-relaxed text-foreground/90">
              {product.description}
            </p>
          </div>
          <Button size="lg" className="mt-2 w-full sm:w-auto" onClick={handleAdd}>
            <ShoppingCart className="h-4 w-4" />
            Savatchaga qo'shish
          </Button>
        </div>
      </div>
    </div>
  )
}
