import { Route, Routes } from "react-router-dom"
import { Toaster } from "sonner"
import { Navbar } from "@/components/Navbar"
import { ProtectedRoute } from "@/components/ProtectedRoute"
import { AuthProvider } from "@/context/AuthContext"
import { CartProvider } from "@/context/CartContext"
import HomePage from "@/pages/HomePage"
import ProductPage from "@/pages/ProductPage"
import CartPage from "@/pages/CartPage"
import LoginPage from "@/pages/LoginPage"
import RegisterPage from "@/pages/RegisterPage"
import SuccessPage from "@/pages/SuccessPage"
import AdminDashboard from "@/pages/AdminDashboard"

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <div className="flex min-h-screen flex-col">
          <Navbar />
          <main className="container flex-1 py-8">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/product/:id" element={<ProductPage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route
                path="/success"
                element={
                  <ProtectedRoute>
                    <SuccessPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute requireStaff>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="*"
                element={
                  <div className="py-20 text-center text-muted-foreground">
                    Sahifa topilmadi (404)
                  </div>
                }
              />
            </Routes>
          </main>
          <footer className="border-t py-6 text-center text-sm text-muted-foreground">
            © {new Date().getFullYear()} Online Do'kon. Barcha huquqlar himoyalangan.
          </footer>
        </div>
        <Toaster richColors position="top-center" />
      </CartProvider>
    </AuthProvider>
  )
}
