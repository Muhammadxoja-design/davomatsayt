import { useAuth } from "@/contexts/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Users,
  School,
  ClipboardCheck,
  AlertCircle,
  TrendingUp,
  Calendar,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function Dashboard() {
  const { user } = useAuth();

  const { data: stats, isLoading } = useQuery({
    queryKey: ["/api/dashboard/stats"],
    enabled: !!user,
  });

  const getCurrentShift = () => {
    const now = new Date();
    const hour = now.getHours();

    if (hour >= 8 && hour < 13) {
      return {
        type: "morning",
        label: "Ertalabki smen",
        time: "08:00 - 13:00",
        color: "bg-blue-500",
      };
    } else if (hour >= 13 && hour < 18) {
      return {
        type: "afternoon",
        label: "Tushdan keyingi smen",
        time: "13:00 - 18:00",
        color: "bg-orange-500",
      };
    }
    return {
      type: "none",
      label: "Smen tashqarida",
      time: "",
      color: "bg-gray-500",
    };
  };

  const shift = getCurrentShift();

  const getRoleDashboard = () => {
    switch (user?.role) {
      case "super_admin":
        return <SuperAdminDashboard stats={stats} isLoading={isLoading} />;
      case "school_admin":
        return <SchoolAdminDashboard stats={stats} isLoading={isLoading} />;
      case "class_admin":
        return <ClassAdminDashboard stats={stats} isLoading={isLoading} />;
      case "parent":
        return <ParentDashboard stats={stats} isLoading={isLoading} />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-page-title">
            Bosh sahifa
          </h1>
          <p className="text-muted-foreground mt-1">
            Xush kelibsiz, {user?.fullName}
          </p>
        </div>
        <Badge
          className={`${shift.color} text-white px-4 py-2 text-sm font-medium`}
          data-testid="badge-current-shift"
        >
          <Calendar className="w-4 h-4 mr-2" />
          {shift.label} {shift.time && `(${shift.time})`}
        </Badge>
      </div>

      {getRoleDashboard()}
    </div>
  );
}

function SuperAdminDashboard({ stats, isLoading }: any) {
  const statCards = [
    {
      title: "Jami viloyatlar",
      value: stats?.provinces || 0,
      icon: School,
      color: "text-blue-600",
      bg: "bg-blue-50 dark:bg-blue-950",
    },
    {
      title: "Jami maktablar",
      value: stats?.schools || 0,
      icon: School,
      color: "text-green-600",
      bg: "bg-green-50 dark:bg-green-950",
    },
    {
      title: "Jami o'quvchilar",
      value: stats?.students || 0,
      icon: Users,
      color: "text-purple-600",
      bg: "bg-purple-50 dark:bg-purple-950",
    },
    {
      title: "Bugungi davomat",
      value: `${stats?.todayPresent || 0}/${stats?.todayTotal || 0}`,
      icon: ClipboardCheck,
      color: "text-orange-600",
      bg: "bg-orange-50 dark:bg-orange-950",
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {statCards.map((card, index) => (
        <Card key={index} className="hover-elevate">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {card.title}
            </CardTitle>
            <div className={`p-2 rounded-lg ${card.bg}`}>
              <card.icon className={`w-4 h-4 ${card.color}`} />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold" data-testid={`stat-${index}`}>
              {isLoading ? "..." : card.value}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function SchoolAdminDashboard({ stats, isLoading }: any) {
  const statCards = [
    {
      title: "Jami sinflar",
      value: stats?.classes || 0,
      icon: School,
      color: "text-blue-600",
      bg: "bg-blue-50 dark:bg-blue-950",
    },
    {
      title: "Jami o'quvchilar",
      value: stats?.students || 0,
      icon: Users,
      color: "text-purple-600",
      bg: "bg-purple-50 dark:bg-purple-950",
    },
    {
      title: "Bugun kelganlar",
      value: stats?.todayPresent || 0,
      icon: ClipboardCheck,
      color: "text-green-600",
      bg: "bg-green-50 dark:bg-green-950",
    },
    {
      title: "Bugun kelmaganlar",
      value: stats?.todayAbsent || 0,
      icon: AlertCircle,
      color: "text-red-600",
      bg: "bg-red-50 dark:bg-red-950",
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {statCards.map((card, index) => (
        <Card key={index} className="hover-elevate">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {card.title}
            </CardTitle>
            <div className={`p-2 rounded-lg ${card.bg}`}>
              <card.icon className={`w-4 h-4 ${card.color}`} />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold" data-testid={`stat-${index}`}>
              {isLoading ? "..." : card.value}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function ClassAdminDashboard({ stats, isLoading }: any) {
  const statCards = [
    {
      title: "Sinfimdagi o'quvchilar",
      value: stats?.students || 0,
      icon: Users,
      color: "text-purple-600",
      bg: "bg-purple-50 dark:bg-purple-950",
    },
    {
      title: "Sinflar boyicha orin  ",
      value: `${stats?.attendanceRate || 0}`,
      icon: TrendingUp,
      color: "text-blue-600",
      bg: "bg-blue-50 dark:bg-blue-950",
    },
    {
      title: "Bugun kelganlar",
      value: stats?.todayPresent || 0,
      icon: ClipboardCheck,
      color: "text-green-600",
      bg: "bg-green-50 dark:bg-green-950",
    },
    {
      title: "Bugun kelmaganlar",
      value: stats?.todayAbsent || 0,
      icon: AlertCircle,
      color: "text-red-600",
      bg: "bg-red-50 dark:bg-red-950",
    },
    {
      title: "Davomat foizi",
      value: `${stats?.attendanceRate || 0}%`,
      icon: TrendingUp,
      color: "text-blue-600",
      bg: "bg-blue-50 dark:bg-blue-950",
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {statCards.map((card, index) => (
        <Card key={index} className="hover-elevate">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {card.title}
            </CardTitle>
            <div className={`p-2 rounded-lg ${card.bg}`}>
              <card.icon className={`w-4 h-4 ${card.color}`} />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold" data-testid={`stat-${index}`}>
              {isLoading ? "..." : card.value}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function ParentDashboard({ stats, isLoading }: any) {
  return (
    <div className="space-y-6">
      <Card className="hover-elevate">
        <CardHeader>
          <CardTitle>Farzandlarim</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-muted-foreground">Yuklanmoqda...</p>
          ) : stats?.children && stats.children.length > 0 ? (
            <div className="space-y-4">
              {stats.children.map((child: any, index: number) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-4 border rounded-lg"
                >
                  <div>
                    <p className="font-medium">{child.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {child.className}
                    </p>
                  </div>
                  <Badge
                    variant={child.presentToday ? "default" : "destructive"}
                  >
                    {child.presentToday ? "Kelgan" : "Kelmagan"}
                  </Badge>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground">Farzandlar mavjud emas</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
