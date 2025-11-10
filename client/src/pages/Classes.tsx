import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GraduationCap, Plus } from "lucide-react";

export default function Classes() {
  const { data: classes, isLoading } = useQuery({ queryKey: ["/api/classes"] });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold" data-testid="text-page-title">Sinflar</h1>
        <Button data-testid="button-add-class">
          <Plus className="w-4 h-4 mr-2" />
          Sinf qo'shish
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {isLoading ? (
          <p data-testid="text-loading">Yuklanmoqda...</p>
        ) : classes && classes.length > 0 ? (
          classes.map((cls: any) => (
            <Card key={cls.id} className="hover-elevate" data-testid={`card-class-${cls.id}`}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <GraduationCap className="w-5 h-5" />
                  <span data-testid={`text-class-name-${cls.id}`}>{cls.name}</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Badge variant="outline" data-testid={`badge-shift-${cls.id}`}>
                  {cls.shiftType === "morning" ? "Ertalabki" : "Tushdan keyingi"}
                </Badge>
              </CardContent>
            </Card>
          ))
        ) : (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              Sinflar topilmadi
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
