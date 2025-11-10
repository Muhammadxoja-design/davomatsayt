import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Home, ArrowLeft } from "lucide-react";

export default function NotFound() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-primary/10 p-4">
      <Card className="w-full max-w-md shadow-lg">
        <CardContent className="pt-12 pb-8 text-center space-y-6">
          <div className="mx-auto w-20 h-20 bg-destructive/10 rounded-full flex items-center justify-center">
            <span className="text-5xl font-bold text-destructive">404</span>
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-bold">Sahifa topilmadi</h1>
            <p className="text-muted-foreground">
              Kechirasiz, siz qidirayotgan sahifa mavjud emas
            </p>
          </div>
          <div className="flex gap-3 justify-center">
            <Button
              variant="outline"
              onClick={() => window.history.back()}
              data-testid="button-back"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Orqaga
            </Button>
            <Button
              onClick={() => setLocation("/dashboard")}
              data-testid="button-home"
            >
              <Home className="w-4 h-4 mr-2" />
              Bosh sahifa
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
