import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Image } from "lucide-react";

export default function PhotoGallery() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold" data-testid="text-page-title">Fotogalereya</h1>

      <Card>
        <CardContent className="py-12 text-center">
          <div className="mx-auto w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
            <Image className="w-8 h-8 text-muted-foreground" />
          </div>
          <p className="text-muted-foreground">Hali fotosuratlar yo'q</p>
        </CardContent>
      </Card>
    </div>
  );
}
