import { useState } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { toast } from "sonner"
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
import { useAuth } from "@/context/AuthContext"
import { isDemo } from "@/lib/supabase"

type LocationState = { from?: string }

export default function LoginPage() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as LocationState)?.from ?? "/admin"

  const [email, setEmail] = useState(isDemo ? "admin@shop.uz" : "")
  const [password, setPassword] = useState(isDemo ? "admin123" : "")
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      await signIn(email, password)
      toast.success("Xush kelibsiz!")
      navigate(from, { replace: true })
    } catch (err) {
      toast.error("Kirishda xatolik", {
        description: err instanceof Error ? err.message : "Noma'lum xatolik",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-sm py-10">
      <Card>
        <CardHeader>
          <CardTitle>Tizimga kirish</CardTitle>
          <CardDescription>
            Admin dashboard va sotib olish uchun email va parolingizni kiriting.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Parol</Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Tekshirilmoqda..." : "Kirish"}
            </Button>
          </form>
          <p className="mt-4 text-center text-sm text-muted-foreground">
            Hisobingiz yo'qmi?{" "}
            <Link to="/register" className="text-primary hover:underline">
              Ro'yxatdan o'tish
            </Link>
          </p>
          {isDemo && (
            <p className="mt-2 text-center text-xs text-muted-foreground">
              Demo rejim: <b>admin@shop.uz</b> / <b>admin123</b>
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
