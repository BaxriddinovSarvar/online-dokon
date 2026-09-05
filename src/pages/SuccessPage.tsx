import { Link } from "react-router-dom"
import { CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

export default function SuccessPage() {
  return (
    <div className="mx-auto max-w-lg py-16">
      <Card>
        <CardContent className="flex flex-col items-center gap-4 p-10 text-center">
          <CheckCircle2 className="h-16 w-16 text-green-600" />
          <h1 className="text-2xl font-bold">Buyurtma qabul qilindi</h1>
          <p className="text-muted-foreground">
            Tabriklaymiz! Sizning buyurtmangiz muvaffaqiyatli amalga oshirildi.
            Tez orada mahsulotlaringiz yetkazib beriladi!
          </p>
          <Button asChild className="mt-2">
            <Link to="/">Xaridni davom ettirish</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
