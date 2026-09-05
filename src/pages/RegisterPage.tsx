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

/** Supabase xatolarini tushunarli o'zbekchaga o'giradi */
function authErrorText(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err ?? "")
  const m = raw.toLowerCase()
  if (m.includes("already registered") || m.includes("already been registered"))
    return "Bu email allaqachon ro'yxatdan o'tgan. Kirish sahifasidan foydalaning."
  if (m.includes("signups not allowed") || m.includes("signup is disabled"))
    return "Ro'yxatdan o'tish o'chirilgan (Supabase → Authentication → Providers)."
  if (m.includes("invalid") && m.includes("email"))
    return "Email manzili noto'g'ri."
  if (m.includes("password")) return "Parol talablari bajarilmadi (kamida 6 belgi)."
  if (m.includes("failed to fetch"))
    return "Supabase'ga ulanib bo'lmadi. Internet / VPN ni tekshiring."
  return raw || "Noma'lum xatolik"
}

export default function RegisterPage() {
  const { signUp } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as LocationState)?.from ?? "/"

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [loading, setLoading] = useState(false)

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault()
    if (password.length < 6) {
      toast.error("Parol kamida 6 ta belgidan iborat bo'lishi kerak")
      return
    }
    if (password !== confirm) {
      toast.error("Parollar mos kelmadi")
      return
    }
    setLoading(true)
    try {
      await signUp(email, password)
      toast.success("Ro'yxatdan o'tdingiz! Xush kelibsiz.")
      navigate(from, { replace: true })
    } catch (err) {
      toast.error("Ro'yxatdan o'tishda xatolik", {
        description: authErrorText(err),
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-sm py-10">
      <Card>
        <CardHeader>
          <CardTitle>Ro'yxatdan o'tish</CardTitle>
          <CardDescription>
            Yangi hisob yarating — email va parol kiriting.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleRegister} className="space-y-4">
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
                autoComplete="new-password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm">Parolni takrorlang</Label>
              <Input
                id="confirm"
                type="password"
                autoComplete="new-password"
                required
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Yaratilmoqda..." : "Ro'yxatdan o'tish"}
            </Button>
          </form>

          <p className="mt-4 text-center text-sm text-muted-foreground">
            Hisobingiz bormi?{" "}
            <Link to="/login" className="text-primary hover:underline">
              Kirish
            </Link>
          </p>
          {isDemo && (
            <p className="mt-2 text-center text-xs text-muted-foreground">
              Demo rejim: ma'lumotlar brauzeringizda (localStorage) saqlanadi.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
