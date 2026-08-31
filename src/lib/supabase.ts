import { createClient, type SupabaseClient } from "@supabase/supabase-js"

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

const isConfigured =
  !!url &&
  !!anonKey &&
  !url.includes("YOUR-PROJECT") &&
  !anonKey.includes("YOUR-ANON")

/**
 * Agar .env to'ldirilmagan bo'lsa, sayt DEMO REJIMDA ishlaydi:
 * mahsulotlar localStorage'da saqlanadi, test admin bilan kirish mumkin.
 */
export const isDemo = !isConfigured

export const supabase: SupabaseClient | null = isConfigured
  ? createClient(url, anonKey)
  : null

export type Product = {
  id: string
  name: string
  price: number
  image_url: string
  description: string
  created_at?: string
}
