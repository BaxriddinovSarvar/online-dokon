import { isDemo, supabase } from "./supabase"
import { DEMO_SELLERS_KEY } from "@/context/AuthContext"

export type Seller = {
  id: string
  email: string
  role: string
}

const DEMO_USERS_KEY = "demo_users"

function readDemoSellers(): string[] {
  try {
    return JSON.parse(localStorage.getItem(DEMO_SELLERS_KEY) ?? "[]") as string[]
  } catch {
    return []
  }
}

function writeDemoSellers(list: string[]) {
  localStorage.setItem(DEMO_SELLERS_KEY, JSON.stringify(list))
}

function demoUserExists(email: string): boolean {
  try {
    const users = JSON.parse(
      localStorage.getItem(DEMO_USERS_KEY) ?? "[]"
    ) as { email: string }[]
    return users.some((u) => u.email === email)
  } catch {
    return false
  }
}

export async function getSellers(): Promise<Seller[]> {
  if (isDemo) {
    return readDemoSellers().map((email) => ({
      id: email,
      email,
      role: "seller",
    }))
  }
  const { data, error } = await supabase!
    .from("profiles")
    .select("id, email, role")
    .eq("role", "seller")
    .order("created_at", { ascending: true })
  if (error) throw error
  return (data ?? []) as Seller[]
}

/** Ro'yxatdan o'tган customer'ни sotuvchi qiladi */
export async function addSellerByEmail(email: string): Promise<void> {
  const mail = email.trim().toLowerCase()
  if (!mail) throw new Error("Email kiriting")

  if (isDemo) {
    if (mail === "admin@shop.uz")
      throw new Error("Admin sotuvchi qilinmaydi")
    if (!demoUserExists(mail))
      throw new Error(
        "Bunday foydalanuvchi yo'q. U avval saytdan ro'yxatdan o'tishi kerak."
      )
    const list = readDemoSellers()
    if (list.includes(mail)) throw new Error("Bu foydalanuvchi allaqachon sotuvchi")
    writeDemoSellers([...list, mail])
    return
  }

  const { data, error } = await supabase!
    .from("profiles")
    .update({ role: "seller" })
    .eq("email", mail)
    .eq("role", "customer")
    .select("id")
  if (error) throw error
  if (!data || data.length === 0) {
    throw new Error(
      "Bunday customer topilmadi. Foydalanuvchi avval saytdan ro'yxatdan o'tishi kerak (yoki allaqachon sotuvchi/admin)."
    )
  }
}

/** Sotuvchini oddiy customer'ga qaytaradi */
export async function removeSeller(idOrEmail: string): Promise<void> {
  if (isDemo) {
    writeDemoSellers(readDemoSellers().filter((e) => e !== idOrEmail))
    return
  }
  const { error } = await supabase!
    .from("profiles")
    .update({ role: "customer" })
    .eq("id", idOrEmail)
    .eq("role", "seller")
  if (error) throw error
}
