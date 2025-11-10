import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { School as SchoolIcon, Plus } from "lucide-react";

export default function Schools() {
  const { data: schools, isLoading } = useQuery({ queryKey: ["/api/schools"] });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold" data-testid="text-page-title">Maktablar</h1>
        <Button data-testid="button-add-school">
          <Plus className="w-4 h-4 mr-2" />
          Maktab qo'shish
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {isLoading ? (
          <p data-testid="text-loading">Yuklanmoqda...</p>
        ) : schools && schools.length > 0 ? (
          schools.map((school: any) => (
            <Card key={school.id} className="hover-elevate" data-testid={`card-school-${school.id}`}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <SchoolIcon className="w-5 h-5" />
                  <span data-testid={`text-school-name-${school.id}`}>{school.name}</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground" data-testid={`text-school-address-${school.id}`}>
                  {school.address}
                </p>
              </CardContent>
            </Card>
          ))
        ) : (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              Maktablar topilmadi
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
