import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, Printer, BarChart3, ClipboardCheck, QrCode as QrIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

export default function QrCodes() {
  const { user } = useAuth();

  const { data: classes, isLoading } = useQuery({
    queryKey: ["/api/qr-codes/classes"],
    enabled: !!user && (user.role === "school_admin" || user.role === "class_admin"),
  });

  const handleDownload = (classId: string, type: "statistics" | "attendance") => {
    const link = document.createElement("a");
    link.href = `/api/qr-codes/download/${classId}/${type}`;
    link.download = `qr-${type}-${classId}.png`;
    link.click();
  };

  const handlePrint = (classId: string, type: "statistics" | "attendance") => {
    window.open(`/api/qr-codes/print/${classId}/${type}`, "_blank");
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">QR Kodlar</h1>
        <div className="grid gap-6 md:grid-cols-2">
          {[1, 2].map((i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-6 w-32" />
                <Skeleton className="h-4 w-48" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-64 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold" data-testid="text-page-title">QR Kodlar</h1>
        <p className="text-muted-foreground mt-1">
          Har bir sinf uchun 2 ta QR kod: statistika va davomat olish
        </p>
      </div>

      {!classes || classes.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <div className="mx-auto w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
              <QrIcon className="w-8 h-8 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground">Sinflar topilmadi</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-8">
          {classes.map((classItem: any) => (
            <div key={classItem.id} className="space-y-4">
              <div className="flex items-center gap-3">
                <h2 className="text-2xl font-semibold">{classItem.name}</h2>
                <Badge variant="outline">
                  {classItem.shiftType === "morning" ? "Ertalabki smen" : "Tushdan keyingi smen"}
                </Badge>
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                {/* Statistics QR Code */}
                <Card className="hover-elevate border-2 border-blue-200 dark:border-blue-900">
                  <CardHeader className="bg-blue-50 dark:bg-blue-950/30">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-500 rounded-lg">
                        <BarChart3 className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <CardTitle className="text-blue-700 dark:text-blue-300">
                          Statistika QR Kod
                        </CardTitle>
                        <CardDescription>
                          Scan qilganda sinf statistikasini ko'rsatadi
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <div className="bg-white dark:bg-gray-900 p-6 rounded-lg border-2 border-blue-300 dark:border-blue-700 mb-4">
                      <div className="bg-gray-200 dark:bg-gray-800 aspect-square rounded-lg flex items-center justify-center">
                        <img
                          src={classItem.statisticsQrUrl || "/api/placeholder/qr"}
                          alt="Statistics QR Code"
                          className="w-full h-full object-contain"
                          data-testid={`img-qr-statistics-${classItem.id}`}
                        />
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => handleDownload(classItem.id, "statistics")}
                        data-testid={`button-download-statistics-${classItem.id}`}
                      >
                        <Download className="w-4 h-4 mr-2" />
                        Yuklab olish
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => handlePrint(classItem.id, "statistics")}
                        data-testid={`button-print-statistics-${classItem.id}`}
                      >
                        <Printer className="w-4 h-4 mr-2" />
                        Chop etish
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Attendance QR Code */}
                <Card className="hover-elevate border-2 border-green-200 dark:border-green-900">
                  <CardHeader className="bg-green-50 dark:bg-green-950/30">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-green-500 rounded-lg">
                        <ClipboardCheck className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <CardTitle className="text-green-700 dark:text-green-300">
                          Davomat QR Kod
                        </CardTitle>
                        <CardDescription>
                          Scan qilganda davomat olish sahifasiga olib boradi
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <div className="bg-white dark:bg-gray-900 p-6 rounded-lg border-2 border-green-300 dark:border-green-700 mb-4">
                      <div className="bg-gray-200 dark:bg-gray-800 aspect-square rounded-lg flex items-center justify-center">
                        <img
                          src={classItem.attendanceQrUrl || "/api/placeholder/qr"}
                          alt="Attendance QR Code"
                          className="w-full h-full object-contain"
                          data-testid={`img-qr-attendance-${classItem.id}`}
                        />
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => handleDownload(classItem.id, "attendance")}
                        data-testid={`button-download-attendance-${classItem.id}`}
                      >
                        <Download className="w-4 h-4 mr-2" />
                        Yuklab olish
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => handlePrint(classItem.id, "attendance")}
                        data-testid={`button-print-attendance-${classItem.id}`}
                      >
                        <Printer className="w-4 h-4 mr-2" />
                        Chop etish
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
