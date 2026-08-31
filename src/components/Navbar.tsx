import { Link, useNavigate } from "react-router-dom"
import { ShoppingCart, Store, LogOut, LayoutDashboard } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useCart } from "@/context/CartContext"
import { useAuth } from "@/context/AuthContext"

export function Navbar() {
  const { count } = useCart()
  const { user, isStaff, signOut } = useAuth()
  const navigate = useNavigate()

  async function handleSignOut() {
    await signOut()
    navigate("/")
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-bold text-lg">
          <Store className="h-5 w-5" />
          Online Do'kon
        </Link>

        <nav className="flex items-center gap-2">
          <Button variant="ghost" asChild>
            <Link to="/">Mahsulotlar</Link>
          </Button>

          {isStaff && (
            <Button variant="ghost" asChild>
              <Link to="/admin">
                <LayoutDashboard className="h-4 w-4" />
                Admin panel
              </Link>
            </Button>
          )}

          <Button variant="ghost" asChild className="relative">
            <Link to="/cart">
              <ShoppingCart className="h-4 w-4" />
              Savatcha
              {count > 0 && (
                <Badge className="ml-1 h-5 min-w-5 justify-center px-1">
                  {count}
                </Badge>
              )}
            </Link>
          </Button>

          {user ? (
            <Button variant="outline" onClick={handleSignOut}>
              <LogOut className="h-4 w-4" />
              Chiqish
            </Button>
          ) : (
            <>
              <Button variant="outline" asChild>
                <Link to="/register">Ro'yxat</Link>
              </Button>
              <Button asChild>
                <Link to="/login">Kirish</Link>
              </Button>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}
