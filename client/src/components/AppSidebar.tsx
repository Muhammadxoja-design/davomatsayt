import { useLocation } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import {
  LayoutDashboard,
  MapPin,
  School,
  Users,
  UserCog,
  ClipboardList,
  QrCode,
  MessageSquare,
  FileText,
  Settings,
  LogOut,
  GraduationCap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export function AppSidebar() {
  const [location, setLocation] = useLocation();
  const { user, logout } = useAuth();

  const superAdminItems = [
    { title: "Bosh sahifa", url: "/dashboard", icon: LayoutDashboard },
    { title: "Viloyatlar", url: "/provinces", icon: MapPin },
    { title: "Maktablar", url: "/schools", icon: School },
    { title: "Foydalanuvchilar", url: "/users", icon: UserCog },
    { title: "Hisobotlar", url: "/reports", icon: FileText },
    { title: "AI Yordamchi", url: "/ai-chat", icon: MessageSquare },
  ];

  const schoolAdminItems = [
    { title: "Bosh sahifa", url: "/dashboard", icon: LayoutDashboard },
    { title: "Sinflar", url: "/classes", icon: GraduationCap },
    { title: "O'quvchilar", url: "/students", icon: Users },
    { title: "Davomat", url: "/attendance", icon: ClipboardList },
    { title: "QR Kodlar", url: "/qr-codes", icon: QrCode },
    { title: "Hisobotlar", url: "/reports", icon: FileText },
    { title: "AI Yordamchi", url: "/ai-chat", icon: MessageSquare },
  ];

  const classAdminItems = [
    { title: "Bosh sahifa", url: "/dashboard", icon: LayoutDashboard },
    { title: "O'quvchilar", url: "/students", icon: Users },
    { title: "Davomat olish", url: "/attendance", icon: ClipboardList },
    { title: "Rasmlar", url: "/photos", icon: QrCode },
    { title: "Hisobotlar", url: "/reports", icon: FileText },
    { title: "AI Yordamchi", url: "/ai-chat", icon: MessageSquare },
  ];

  const parentItems = [
    { title: "Bosh sahifa", url: "/dashboard", icon: LayoutDashboard },
    { title: "Farzandlarim", url: "/my-children", icon: Users },
    { title: "Davomat tarixi", url: "/attendance-history", icon: ClipboardList },
    { title: "Xabarnomalar", url: "/notifications", icon: MessageSquare },
  ];

  const getMenuItems = () => {
    switch (user?.role) {
      case "super_admin":
        return superAdminItems;
      case "school_admin":
        return schoolAdminItems;
      case "class_admin":
        return classAdminItems;
      case "parent":
        return parentItems;
      default:
        return [];
    }
  };

  const menuItems = getMenuItems();

  const handleLogout = () => {
    logout();
    setLocation("/login");
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map(n => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const getRoleLabel = (role: string) => {
    const labels: Record<string, string> = {
      super_admin: "Katta Admin",
      school_admin: "Maktab Admini",
      class_admin: "Sinf Admini",
      parent: "Ota-ona",
    };
    return labels[role] || role;
  };

  return (
    <Sidebar>
      <SidebarHeader className="border-b p-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
            <School className="w-5 h-5 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="font-semibold text-sm truncate">Davomat Tizimi</h2>
            <p className="text-xs text-muted-foreground truncate">{getRoleLabel(user?.role || "")}</p>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Menyu</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton
                    asChild
                    isActive={location === item.url}
                    data-testid={`link-${item.url.slice(1)}`}
                  >
                    <a href={item.url} onClick={(e) => { e.preventDefault(); setLocation(item.url); }}>
                      <item.icon className="w-4 h-4" />
                      <span>{item.title}</span>
                    </a>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  isActive={location === "/settings"}
                  data-testid="link-settings"
                >
                  <a href="/settings" onClick={(e) => { e.preventDefault(); setLocation("/settings"); }}>
                    <Settings className="w-4 h-4" />
                    <span>Sozlamalar</span>
                  </a>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t p-4">
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <Avatar className="w-9 h-9">
              <AvatarFallback className="bg-primary/10 text-primary font-medium text-sm">
                {getInitials(user?.fullName || "U")}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user?.fullName}</p>
              <p className="text-xs text-muted-foreground truncate">{user?.phone}</p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="w-full"
            onClick={handleLogout}
            data-testid="button-logout"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Chiqish
          </Button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
