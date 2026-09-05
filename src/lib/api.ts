import { isDemo, supabase, type Product } from "./supabase"

const DEMO_KEY = "demo_products"

const seedProducts: Product[] = [
  {
    id: "1",
    name: "Simsiz quloqchin (Wireless)",
    price: 349000,
    image_url:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80",
    description:
      "Bluetooth 5.3, faol shovqinni bostirish (ANC), 30 soatgacha ishlash vaqti. Qulay va yengil dizayn kunlik foydalanish uchun ideal.",
    created_at: new Date().toISOString(),
  },
  {
    id: "2",
    name: "Smart soat Series 7",
    price: 1290000,
    image_url:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80",
    description:
      "AMOLED displey, yurak urishi va SpO2 sensori, GPS, 50m suvga chidamlilik. 100+ sport rejimi bilan.",
    created_at: new Date().toISOString(),
  },
  {
    id: "3",
    name: "Mexanik klaviatura RGB",
    price: 520000,
    image_url:
      "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&q=80",
    description:
      "Hot-swap switch'lar, to'liq RGB yoritish, alyuminiy korpus. Gaming va dasturlash uchun mukammal tanlov.",
    created_at: new Date().toISOString(),
  },
  {
    id: "4",
    name: "Noutbuk sumkasi 15.6\"",
    price: 180000,
    image_url:
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&q=80",
    description:
      "Suv o'tkazmaydigan mato, zarbaga chidamli to'ldirma, ko'p bo'limli. USB zaryadlash porti bilan.",
    created_at: new Date().toISOString(),
  },
  {
    id: "5",
    name: "Simsiz sichqoncha",
    price: 145000,
    image_url:
      "https://images.unsplash.com/photo-1527814050087-3793815479db?w=600&q=80",
    description:
      "2.4GHz + Bluetooth, 4000 DPI, jim tugmalar, ergonomik shakl. Bir yil batareya ishlash muddati.",
    created_at: new Date().toISOString(),
  },
  {
    id: "6",
    name: "Portativ zaryadlovchi 20000mAh",
    price: 265000,
    image_url:
      "https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=600&q=80",
    description:
      "22.5W tez zaryadlash, USB-C PD, ikkita chiqish porti. Telefon va planshetni bir necha marta zaryadlaydi.",
    created_at: new Date().toISOString(),
  },
]

function readDemo(): Product[] {
  try {
    const raw = localStorage.getItem(DEMO_KEY)
    if (!raw) {
      localStorage.setItem(DEMO_KEY, JSON.stringify(seedProducts))
      return seedProducts
    }
    return JSON.parse(raw) as Product[]
  } catch {
    return seedProducts
  }
}

function writeDemo(list: Product[]) {
  localStorage.setItem(DEMO_KEY, JSON.stringify(list))
}

export async function getProducts(): Promise<Product[]> {
  if (isDemo) {
    return readDemo().sort((a, b) =>
      (b.created_at ?? "").localeCompare(a.created_at ?? "")
    )
  }
  const { data, error } = await supabase!
    .from("products")
    .select("*")
    .order("created_at", { ascending: false })
  if (error) throw error
  return data as Product[]
}

export async function getProduct(id: string): Promise<Product | null> {
  if (isDemo) {
    return readDemo().find((p) => p.id === id) ?? null
  }
  const { data, error } = await supabase!
    .from("products")
    .select("*")
    .eq("id", id)
    .single()
  if (error) return null
  return data as Product
}

export type NewProduct = Omit<Product, "id" | "created_at">

export async function addProduct(input: NewProduct): Promise<Product> {
  if (isDemo) {
    const list = readDemo()
    const created: Product = {
      ...input,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString(),
    }
    writeDemo([created, ...list])
    return created
  }
  const { data, error } = await supabase!
    .from("products")
    .insert(input)
    .select()
    .single()
  if (error) throw error
  return data as Product
}
