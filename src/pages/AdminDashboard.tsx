import { useEffect, useState } from "react"
import { toast } from "sonner"
import { Plus, Package, Store, UserPlus, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { addProduct, getProducts, type NewProduct } from "@/lib/api"
import {
  addSellerByEmail,
  getSellers,
  removeSeller,
  type Seller,
} from "@/lib/sellers"
import { useAuth } from "@/context/AuthContext"
import { formatPrice } from "@/lib/utils"
import type { Product } from "@/lib/supabase"

const empty: NewProduct = {
  name: "",
  price: 0,
  image_url: "",
  description: "",
}

const roleLabel: Record<string, string> = {
  admin: "Administrator",
  seller: "Sotuvchi",
  customer: "Mijoz",
}

export default function AdminDashboard() {
  const { user, role, isAdmin } = useAuth()
  const [form, setForm] = useState<NewProduct>(empty)
  const [saving, setSaving] = useState(false)
  const [products, setProducts] = useState<Product[]>([])

  function refresh() {
    getProducts().then(setProducts).catch(() => setProducts([]))
  }

  useEffect(refresh, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name || form.price <= 0 || !form.image_url || !form.description) {
      toast.error("Barcha maydonlarni to'ldiring")
      return
    }
    setSaving(true)
    try {
      await addProduct(form)
      toast.success("Mahsulot qo'shildi", { description: form.name })
      setForm(empty)
      refresh()
    } catch (err) {
      toast.error("Saqlashda xatolik", {
        description: err instanceof Error ? err.message : "Noma'lum xatolik",
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-bold tracking-tight">Admin panel</h1>
        <Badge variant={isAdmin ? "default" : "secondary"}>
          {roleLabel[role] ?? role}
        </Badge>
      </div>
      <p className="-mt-4 text-muted-foreground">
        {user?.email} sifatida tizimga kirgansiz
      </p>

      <div className="grid gap-6 lg:grid-cols-[420px_1fr]">
        <Card className="h-fit">
          <CardHeader>
            <CardTitle className="text-xl">Yangi mahsulot qo'shish</CardTitle>
            <CardDescription>
              Ma'lumotlar Supabase bazasiga saqlanadi.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Mahsulot nomi</Label>
                <Input
                  id="name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="price">Narxi (so'm)</Label>
                <Input
                  id="price"
                  type="number"
                  min={0}
                  value={form.price || ""}
                  onChange={(e) =>
                    setForm({ ...form, price: Number(e.target.value) })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="image_url">Rasm URL manzili</Label>
                <Input
                  id="image_url"
                  type="url"
                  placeholder="https://..."
                  value={form.image_url}
                  onChange={(e) =>
                    setForm({ ...form, image_url: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Tavsif</Label>
                <Textarea
                  id="description"
                  rows={4}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                />
              </div>
              {form.image_url && (
                <img
                  src={form.image_url}
                  alt="Ko'rinish"
                  className="h-32 w-full rounded-md border object-cover"
                  onError={(e) => (e.currentTarget.style.display = "none")}
                  onLoad={(e) => (e.currentTarget.style.display = "block")}
                />
              )}
              <Button type="submit" className="w-full" disabled={saving}>
                <Plus className="h-4 w-4" />
                {saving ? "Saqlanmoqda..." : "Mahsulot qo'shish"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <Package className="h-5 w-5" />
              Mavjud mahsulotlar ({products.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {products.length === 0 && (
              <p className="py-8 text-center text-sm text-muted-foreground">
                Hozircha mahsulotlar yo'q
              </p>
            )}
            {products.map((p, i) => (
              <div key={p.id}>
                {i > 0 && <Separator className="mb-3" />}
                <div className="flex items-center gap-3">
                  <img
                    src={p.image_url}
                    alt={p.name}
                    className="h-12 w-12 rounded border object-cover"
                    onError={(e) => {
                      e.currentTarget.src = "https://placehold.co/100x100"
                    }}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{p.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {formatPrice(p.price)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {isAdmin && <SellersManager />}
    </div>
  )
}

function SellersManager() {
  const [sellers, setSellers] = useState<Seller[]>([])
  const [email, setEmail] = useState("")
  const [busy, setBusy] = useState(false)

  function refresh() {
    getSellers().then(setSellers).catch(() => setSellers([]))
  }

  useEffect(refresh, [])

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    try {
      await addSellerByEmail(email)
      toast.success("Sotuvchi qo'shildi", { description: email })
      setEmail("")
      refresh()
    } catch (err) {
      toast.error("Sotuvchi qo'shilmadi", {
        description: err instanceof Error ? err.message : "Noma'lum xatolik",
      })
    } finally {
      setBusy(false)
    }
  }

  async function handleRemove(s: Seller) {
    if (!confirm(`${s.email} sotuvchilikdan olib tashlansinmi?`)) return
    try {
      await removeSeller(s.id)
      toast.success("Sotuvchi olib tashlandi")
      refresh()
    } catch (err) {
      toast.error("Xatolik", {
        description: err instanceof Error ? err.message : "Noma'lum xatolik",
      })
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-xl">
          <Store className="h-5 w-5" />
          Sotuvchilar ({sellers.length})
        </CardTitle>
        <CardDescription>
          Sotuvchi avval saytdan ro'yxatdan o'tsin, so'ng bu yerga uning
          emailini kiriting. Sotuvchi mahsulot qo'sha/tahrirlashi mumkin bo'ladi.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={handleAdd} className="flex flex-col gap-2 sm:flex-row">
          <Input
            type="email"
            required
            placeholder="sotuvchi@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Button type="submit" disabled={busy} className="shrink-0">
            <UserPlus className="h-4 w-4" />
            {busy ? "..." : "Sotuvchi qilish"}
          </Button>
        </form>

        <div className="space-y-2">
          {sellers.length === 0 && (
            <p className="py-6 text-center text-sm text-muted-foreground">
              Hozircha sotuvchilar yo'q
            </p>
          )}
          {sellers.map((s, i) => (
            <div key={s.id}>
              {i > 0 && <Separator className="mb-2" />}
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-sm">{s.email}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 shrink-0"
                  onClick={() => handleRemove(s)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
