import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Users, Plus } from "lucide-react";

export default function Students() {
  const { user } = useAuth();
  const { data: students, isLoading } = useQuery({
    queryKey: ["/api/students/class", user?.classId],
    enabled: !!user?.classId,
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold" data-testid="text-page-title">O'quvchilar</h1>
        <Button data-testid="button-add-student">
          <Plus className="w-4 h-4 mr-2" />
          O'quvchi qo'shish
        </Button>
      </div>

      {isLoading ? (
        <p data-testid="text-loading">Yuklanmoqda...</p>
      ) : students && students.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {students.map((student: any) => (
            <Card key={student.id} className="hover-elevate" data-testid={`card-student-${student.id}`}>
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <Avatar>
                    <AvatarImage src={student.photoUrl} />
                    <AvatarFallback>
                      {student.firstName[0]}{student.lastName[0]}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium" data-testid={`text-student-name-${student.id}`}>
                      {student.firstName} {student.lastName}
                    </p>
                    <p className="text-sm text-muted-foreground" data-testid={`text-student-phone-${student.id}`}>
                      {student.parentPhone}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <div className="mx-auto w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
              <Users className="w-8 h-8 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground">O'quvchilar topilmadi</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
