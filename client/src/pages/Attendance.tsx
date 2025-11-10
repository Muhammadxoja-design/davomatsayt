import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle2, XCircle, Clock, FileText, Upload, Calendar } from "lucide-react";
import { AttendanceStatus, ShiftType } from "@shared/schema";

export default function Attendance() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
  const [selectedShift, setSelectedShift] = useState<ShiftType>("morning");
  const [selectedHour, setSelectedHour] = useState(1);

  const { data: students, isLoading } = useQuery({
    queryKey: ["/api/students/class", user?.classId],
    enabled: !!user?.classId,
  });

  const { data: attendanceData } = useQuery({
    queryKey: ["/api/attendance", user?.classId, selectedDate, selectedShift, selectedHour],
    enabled: !!user?.classId,
  });

  const markAttendanceMutation = useMutation({
    mutationFn: async (data: { studentId: string; status: AttendanceStatus; photoUrl?: string }) => {
      return await apiRequest("POST", "/api/attendance/mark", {
        ...data,
        classId: user?.classId,
        date: selectedDate,
        shiftType: selectedShift,
        hour: selectedHour,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/attendance"] });
      toast({
        title: "Muvaffaqiyatli!",
        description: "Davomat belgilandi",
      });
    },
  });

  const handleStatusChange = (studentId: string, status: AttendanceStatus) => {
    markAttendanceMutation.mutate({ studentId, status });
  };

  const getStatusIcon = (status: AttendanceStatus) => {
    switch (status) {
      case "present":
        return <CheckCircle2 className="w-5 h-5 text-green-600" />;
      case "absent":
        return <XCircle className="w-5 h-5 text-red-600" />;
      case "late":
        return <Clock className="w-5 h-5 text-yellow-600" />;
      case "excused":
        return <FileText className="w-5 h-5 text-blue-600" />;
    }
  };

  const getStatusBadge = (status: AttendanceStatus) => {
    const variants: Record<AttendanceStatus, { variant: any; label: string }> = {
      present: { variant: "default", label: "Kelgan" },
      absent: { variant: "destructive", label: "Kelmagan" },
      late: { variant: "secondary", label: "Kechikkan" },
      excused: { variant: "outline", label: "Sababli" },
    };
    const { variant, label } = variants[status];
    return <Badge variant={variant}>{label}</Badge>;
  };

  const getCurrentShiftHours = () => {
    if (selectedShift === "morning") {
      return [
        { value: 1, label: "1-soat (08:00-09:00)" },
        { value: 2, label: "2-soat (09:00-10:00)" },
        { value: 3, label: "3-soat (10:00-11:00)" },
        { value: 4, label: "4-soat (11:00-12:00)" },
        { value: 5, label: "5-soat (12:00-13:00)" },
      ];
    } else {
      return [
        { value: 1, label: "1-soat (13:00-14:00)" },
        { value: 2, label: "2-soat (14:00-15:00)" },
        { value: 3, label: "3-soat (15:00-16:00)" },
        { value: 4, label: "4-soat (16:00-17:00)" },
        { value: 5, label: "5-soat (17:00-18:00)" },
      ];
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold" data-testid="text-page-title">Davomat olish</h1>
        <p className="text-muted-foreground mt-1">
          O'quvchilar davomatini belgilang
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Sana va Smen tanlash
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="date">Sana</Label>
            <Input
              id="date"
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              data-testid="input-date"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="shift">Smen</Label>
            <Select value={selectedShift} onValueChange={(v) => setSelectedShift(v as ShiftType)}>
              <SelectTrigger id="shift" data-testid="select-shift">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="morning">Ertalabki (08:00-13:00)</SelectItem>
                <SelectItem value="afternoon">Tushdan keyingi (13:00-18:00)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="hour">Soat</Label>
            <Select value={selectedHour.toString()} onValueChange={(v) => setSelectedHour(parseInt(v))}>
              <SelectTrigger id="hour" data-testid="select-hour">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {getCurrentShiftHours().map((hour) => (
                  <SelectItem key={hour.value} value={hour.value.toString()}>
                    {hour.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>O'quvchilar ro'yxati</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-muted-foreground">Yuklanmoqda...</p>
          ) : !students || students.length === 0 ? (
            <p className="text-muted-foreground">O'quvchilar topilmadi</p>
          ) : (
            <div className="space-y-3">
              {students.map((student: any) => {
                const attendance = attendanceData?.find((a: any) => a.studentId === student.id);
                const currentStatus: AttendanceStatus = attendance?.status || "absent";

                return (
                  <div
                    key={student.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover-elevate"
                    data-testid={`student-${student.id}`}
                  >
                    <div className="flex items-center gap-4">
                      {student.photoUrl ? (
                        <img
                          src={student.photoUrl}
                          alt={`${student.firstName} ${student.lastName}`}
                          className="w-12 h-12 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                          <span className="text-lg font-medium text-primary">
                            {student.firstName[0]}{student.lastName[0]}
                          </span>
                        </div>
                      )}
                      <div>
                        <p className="font-medium">
                          {student.firstName} {student.lastName}
                        </p>
                        <p className="text-sm text-muted-foreground">{student.parentPhone}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {getStatusBadge(currentStatus)}
                      <Select
                        value={currentStatus}
                        onValueChange={(v) => handleStatusChange(student.id, v as AttendanceStatus)}
                      >
                        <SelectTrigger className="w-[150px]" data-testid={`select-status-${student.id}`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="present">
                            <div className="flex items-center gap-2">
                              <CheckCircle2 className="w-4 h-4 text-green-600" />
                              Kelgan
                            </div>
                          </SelectItem>
                          <SelectItem value="absent">
                            <div className="flex items-center gap-2">
                              <XCircle className="w-4 h-4 text-red-600" />
                              Kelmagan
                            </div>
                          </SelectItem>
                          <SelectItem value="late">
                            <div className="flex items-center gap-2">
                              <Clock className="w-4 h-4 text-yellow-600" />
                              Kechikkan
                            </div>
                          </SelectItem>
                          <SelectItem value="excused">
                            <div className="flex items-center gap-2">
                              <FileText className="w-4 h-4 text-blue-600" />
                              Sababli
                            </div>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
