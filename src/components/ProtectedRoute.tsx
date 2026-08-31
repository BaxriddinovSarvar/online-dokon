import { Link, Navigate, useLocation } from "react-router-dom"
import { ShieldAlert } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/context/AuthContext"

export function ProtectedRoute({
  children,
  requireAdmin = false,
  requireStaff = false,
}: {
  children: React.ReactNode
  /** faqat admin (yagona) */
  requireAdmin?: boolean
  /** admin yoki sotuvchi */
  requireStaff?: boolean
}) {
  const { user, isAdmin, isStaff, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-muted-foreground">
        Yuklanmoqda...
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }

  const denied =
    (requireAdmin && !isAdmin) || (requireStaff && !isStaff)

  if (denied) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-20 text-center">
        <ShieldAlert className="h-12 w-12 text-destructive" />
        <h1 className="text-xl font-semibold">Ruxsat yo'q</h1>
        <p className="text-muted-foreground">
          {requireAdmin
            ? "Bu bo'lim faqat administrator uchun."
            : "Bu sahifa faqat administrator va sotuvchilar uchun."}{" "}
          Sizning hisobingizda yetarli huquq yo'q.
        </p>
        <Button asChild>
          <Link to="/">Bosh sahifaga qaytish</Link>
        </Button>
      </div>
    )
  }

  return <>{children}</>
}
