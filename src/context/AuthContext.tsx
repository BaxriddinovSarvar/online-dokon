import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react"
import { isDemo, supabase } from "@/lib/supabase"

type AuthUser = {
  id: string
  email: string
}

export type Role = "admin" | "seller" | "customer"

type AuthContextValue = {
  user: AuthUser | null
  role: Role
  /** role === 'admin' */
  isAdmin: boolean
  /** role === 'admin' || role === 'seller' — mahsulot boshqara oladi */
  isStaff: boolean
  loading: boolean
  signIn: (email: string, password: string) => Promise<void>
  signUp: (email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
  /** demo rejim uchun: rol o'zgargach UI yangilансin */
  refreshRole: () => void
}

const DEMO_ADMIN = { email: "admin@shop.uz", password: "admin123" }
const DEMO_SESSION_KEY = "demo_session"
const DEMO_USERS_KEY = "demo_users"
export const DEMO_SELLERS_KEY = "demo_sellers"

type DemoUser = { email: string; password: string }

function readDemoUsers(): DemoUser[] {
  try {
    return JSON.parse(localStorage.getItem(DEMO_USERS_KEY) ?? "[]") as DemoUser[]
  } catch {
    return []
  }
}

function readDemoSellers(): string[] {
  try {
    return JSON.parse(
      localStorage.getItem(DEMO_SELLERS_KEY) ?? "[]"
    ) as string[]
  } catch {
    return []
  }
}

function demoRoleFor(email: string | undefined): Role {
  if (!email) return "customer"
  if (email === DEMO_ADMIN.email) return "admin"
  if (readDemoSellers().includes(email)) return "seller"
  return "customer"
}

async function fetchRole(userId: string): Promise<Role> {
  try {
    const { data } = await supabase!
      .from("profiles")
      .select("role")
      .eq("id", userId)
      .single()
    return (data?.role as Role) ?? "customer"
  } catch {
    return "customer"
  }
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [role, setRole] = useState<Role>("customer")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (isDemo) {
      try {
        const raw = localStorage.getItem(DEMO_SESSION_KEY)
        if (raw) {
          const u = JSON.parse(raw) as AuthUser
          setUser(u)
          setRole(demoRoleFor(u.email))
        }
      } catch {
        /* ignore */
      }
      setLoading(false)
      return
    }

    let active = true

    supabase!.auth.getSession().then(async ({ data }) => {
      if (!active) return
      const s = data.session
      if (s) {
        setUser({ id: s.user.id, email: s.user.email ?? "" })
        setRole(await fetchRole(s.user.id))
      }
      setLoading(false)
    })

    const { data: sub } = supabase!.auth.onAuthStateChange((_event, session) => {
      if (!active) return
      if (session) {
        setUser({ id: session.user.id, email: session.user.email ?? "" })
        setTimeout(async () => {
          if (active) setRole(await fetchRole(session.user.id))
        }, 0)
      } else {
        setUser(null)
        setRole("customer")
      }
    })

    return () => {
      active = false
      sub.subscription.unsubscribe()
    }
  }, [])

  function demoLogin(email: string) {
    const u: AuthUser = { id: "demo-" + email, email }
    localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(u))
    setUser(u)
    setRole(demoRoleFor(email))
  }

  function refreshRole() {
    if (isDemo) setRole(demoRoleFor(user?.email))
    else if (user) fetchRole(user.id).then(setRole)
  }

  async function signIn(email: string, password: string) {
    const mail = email.trim().toLowerCase()

    if (isDemo) {
      const known =
        (mail === DEMO_ADMIN.email && password === DEMO_ADMIN.password) ||
        readDemoUsers().some((u) => u.email === mail && u.password === password)
      if (known) {
        demoLogin(mail)
        return
      }
      throw new Error(
        "Email yoki parol xato. Test admin: admin@shop.uz / admin123"
      )
    }

    const { error } = await supabase!.auth.signInWithPassword({
      email: mail,
      password,
    })
    if (error) throw error
  }

  async function signUp(email: string, password: string) {
    const mail = email.trim().toLowerCase()

    if (isDemo) {
      if (
        mail === DEMO_ADMIN.email ||
        readDemoUsers().some((u) => u.email === mail)
      ) {
        throw new Error("Bu email allaqachon ro'yxatdan o'tgan")
      }
      const users = readDemoUsers()
      users.push({ email: mail, password })
      localStorage.setItem(DEMO_USERS_KEY, JSON.stringify(users))
      demoLogin(mail)
      return
    }

    // Email tasdiqlashsiz: Supabase'da "Confirm email" o'chirilgan bo'lishi kerak
    const { data, error } = await supabase!.auth.signUp({
      email: mail,
      password,
    })
    if (error) throw error

    if (!data.session) {
      const { error: e2 } = await supabase!.auth.signInWithPassword({
        email: mail,
        password,
      })
      if (e2) {
        throw new Error(
          'Hisob yaratildi, lekin Supabase\'da email tasdiqlash yoqilgan. ' +
            'Authentication → Sign In / Providers → Email → "Confirm email" ni o\'chiring.'
        )
      }
    }
  }

  async function signOut() {
    if (isDemo) {
      localStorage.removeItem(DEMO_SESSION_KEY)
      setUser(null)
      setRole("customer")
      return
    }
    await supabase!.auth.signOut()
  }

  const isAdmin = role === "admin"
  const isStaff = role === "admin" || role === "seller"

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        isAdmin,
        isStaff,
        loading,
        signIn,
        signUp,
        signOut,
        refreshRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth AuthProvider ichida ishlatilishi kerak")
  return ctx
}
