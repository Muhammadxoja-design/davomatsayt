import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, Download } from "lucide-react";

export default function Reports() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold" data-testid="text-page-title">Hisobotlar</h1>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="hover-elevate">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Kunlik hisobot
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Bugungi davomat hisoboti
            </p>
            <Button variant="outline" className="w-full" data-testid="button-download-daily">
              <Download className="w-4 h-4 mr-2" />
              Yuklab olish
            </Button>
          </CardContent>
        </Card>

        <Card className="hover-elevate">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Haftalik hisobot
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Shu hafta davomati
            </p>
            <Button variant="outline" className="w-full" data-testid="button-download-weekly">
              <Download className="w-4 h-4 mr-2" />
              Yuklab olish
            </Button>
          </CardContent>
        </Card>

        <Card className="hover-elevate">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Oylik hisobot
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Shu oy davomati
            </p>
            <Button variant="outline" className="w-full" data-testid="button-download-monthly">
              <Download className="w-4 h-4 mr-2" />
              Yuklab olish
            </Button>
          </CardContent>
        </Card>

        <Card className="hover-elevate">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Yillik hisobot
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Butun yil davomati
            </p>
            <Button variant="outline" className="w-full" data-testid="button-download-yearly">
              <Download className="w-4 h-4 mr-2" />
              Yuklab olish
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
