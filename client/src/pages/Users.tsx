import React, { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Users as UsersIcon, Plus, Shield } from "lucide-react";

const roleLabels: Record<string, string> = {
  super_admin: "Katta Admin",
  school_admin: "Maktab Admini",
  class_admin: "Sinf Admini",
  parent: "Ota-ona",
};

const roleBadgeVariants: Record<string, string> = {
  super_admin: "destructive",
  school_admin: "default",
  class_admin: "secondary",
  parent: "outline",
};

export default function Users() {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    phone: "",
    password: "",
    fullName: "",
    role: "parent",
    schoolId: "",
  });

  // helper to normalize API responses that might be { data: [...] } or array
  const normalizeArray = (res: any) => {
    if (Array.isArray(res)) return res;
    if (!res) return [];
    if (Array.isArray(res.data)) return res.data;
    if (Array.isArray(res.schools)) return res.schools;
    if (Array.isArray(res.users)) return res.users;
    return [];
  };

  // Query functions
  const fetchUsers = async () => {
    const res = await apiRequest("GET", "/api/users");
    return normalizeArray(res);
  };
  const fetchSchools = async () => {
    const res = await apiRequest("GET", "/api/schools");
    return normalizeArray(res);
  };

  const { data: users = [], isLoading: usersLoading } = useQuery<any[]>({
    queryKey: ["/api/users"],
    queryFn: fetchUsers,
  });

  const { data: schools = [], isLoading: schoolsLoading } = useQuery<any[]>({
    queryKey: ["/api/schools"],
    queryFn: fetchSchools,
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/users", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      toast({
        title: "Muvaffaqiyatli!",
        description: "Foydalanuvchi qo'shildi",
      });
      setOpen(false);
      setFormData({
        phone: "",
        password: "",
        fullName: "",
        role: "parent",
        schoolId: "",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Xatolik",
        description: error?.message || "Foydalanuvchi qo'shishda xatolik",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = () => {
    if (!formData.phone || !formData.password || !formData.fullName) {
      toast({
        title: "Xatolik",
        description: "Barcha maydonlarni to'ldiring",
        variant: "destructive",
      });
      return;
    }

    if (formData.role === "school_admin" && !formData.schoolId) {
      toast({
        title: "Xatolik",
        description: "Iltimos, maktabni tanlang (school_admin uchun).",
        variant: "destructive",
      });
      return;
    }

    const payload: any = {
      phone: formData.phone,
      password: formData.password,
      fullName: formData.fullName,
      role: formData.role,
    };
    if (formData.schoolId) payload.schoolId = formData.schoolId;

    createMutation.mutate(payload);
  };

  // ensure we always work with an array
  const schoolsList = Array.isArray(schools) ? schools : [];
  const usersList = Array.isArray(users) ? users : [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold" data-testid="text-page-title">
          Foydalanuvchilar
        </h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-user">
              <Plus className="w-4 h-4 mr-2" />
              Foydalanuvchi qo'shish
            </Button>
          </DialogTrigger>

          <DialogContent>
            <DialogHeader>
              <DialogTitle>Yangi foydalanuvchi</DialogTitle>
            </DialogHeader>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSubmit();
              }}
              className="space-y-4"
            >
              <div>
                <Label>To'liq ism</Label>
                <Input
                  value={formData.fullName}
                  onChange={(e) =>
                    setFormData({ ...formData, fullName: e.target.value })
                  }
                  placeholder="Ism Familiya"
                  data-testid="input-user-fullname"
                />
              </div>

              <div>
                <Label>Telefon raqam</Label>
                <Input
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData({ ...formData, phone: e.target.value })
                  }
                  placeholder="+998901234567"
                  data-testid="input-user-phone"
                />
              </div>

              <div>
                <Label>Parol</Label>
                <Input
                  type="password"
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                  placeholder="Parol"
                  data-testid="input-user-password"
                />
              </div>

              <div>
                <Label>Rol</Label>
                <Select
                  value={formData.role}
                  onValueChange={(value) =>
                    setFormData({ ...formData, role: value })
                  }
                >
                  <SelectTrigger data-testid="select-user-role">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="parent">Ota-ona</SelectItem>
                    <SelectItem value="class_admin">Sinf Admini</SelectItem>
                    <SelectItem value="school_admin">Maktab Admini</SelectItem>
                    <SelectItem value="super_admin">Katta Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {formData.role === "school_admin" && (
                <div>
                  <Label>Maktab</Label>
                  <Select
                    value={formData.schoolId}
                    onValueChange={(value) =>
                      setFormData({ ...formData, schoolId: value })
                    }
                  >
                    <SelectTrigger data-testid="select-user-school">
                      <SelectValue
                        placeholder={
                          schoolsLoading
                            ? "Maktablar yuklanmoqda"
                            : schoolsList.length > 0
                            ? "Maktabni tanlang"
                            : "Maktab topilmadi"
                        }
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {schoolsLoading ? (
                        <SelectItem value="__loading" disabled>
                          Yuklanmoqda...
                        </SelectItem>
                      ) : schoolsList.length > 0 ? (
                        schoolsList.map((s: any, idx: number) => {
                          const id = s.id ?? s._id ?? String(idx);
                          const name =
                            s.name ?? s.title ?? s.schoolName ?? `Maktab ${id}`;
                          return (
                            <SelectItem key={id} value={String(id)}>
                              {name}
                            </SelectItem>
                          );
                        })
                      ) : (
                        <SelectItem key="no-school" value="__no-school" disabled>
                          Maktab topilmadi
                        </SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <Button
                type="submit"
                className="w-full"
                data-testid="button-save-user"
                disabled={createMutation.isLoading}
              >
                {createMutation.isLoading ? "Saqlanmoqda..." : "Saqlash"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {usersLoading ? (
        <div className="flex items-center justify-center py-12">
          <p className="text-muted-foreground" data-testid="text-loading">
            Yuklanmoqda...
          </p>
        </div>
      ) : usersList && usersList.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {usersList.map((user: any, index: number) => (
            <Card
              key={user.id ?? user._id ?? `${user.phone ?? "user"}-${index}`}
              className="hover-elevate"
              data-testid={`card-user-${user.id ?? user._id ?? index}`}
            >
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <Avatar>
                    <AvatarFallback>
                      {user.fullName
                        ? user.fullName
                            .split(" ")
                            .map((n: string) => n?.[0] ?? "")
                            .join("")
                        : (user.phone || "").slice(-4)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p
                      className="truncate"
                      data-testid={`text-user-name-${user.id ?? user._id}`}
                    >
                      {user.fullName}
                    </p>
                    <p
                      className="text-sm text-muted-foreground truncate"
                      data-testid={`text-user-phone-${user.id ?? user._id}`}
                    >
                      {user.phone}
                    </p>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <Badge
                    variant={roleBadgeVariants[user.role] || "default"}
                    data-testid={`badge-role-${user.id ?? user._id}`}
                  >
                    {user.role === "super_admin" && (
                      <Shield className="w-3 h-3 mr-1" />
                    )}
                    {roleLabels[user.role] || user.role}
                  </Badge>
                  {user.isActive ? (
                    <span
                      className="text-xs text-green-600 dark:text-green-400"
                      data-testid={`text-status-${user.id ?? user._id}`}
                    >
                      Aktiv
                    </span>
                  ) : (
                    <span
                      className="text-xs text-red-600 dark:text-red-400"
                      data-testid={`text-status-${user.id ?? user._id}`}
                    >
                      Nofaol
                    </span>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <div className="mx-auto w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
              <UsersIcon className="w-8 h-8 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground">Foydalanuvchilar topilmadi</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
