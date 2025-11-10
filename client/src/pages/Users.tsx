import { useQuery, useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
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

const roleBadgeVariants: Record<string, any> = {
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
  });

  const { data: users, isLoading } = useQuery({ queryKey: ["/api/users"] });

  const createMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/users", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      toast({ title: "Muvaffaqiyatli!", description: "Foydalanuvchi qo'shildi" });
      setOpen(false);
      setFormData({ phone: "", password: "", fullName: "", role: "parent" });
    },
    onError: (error: any) => {
      toast({ 
        title: "Xatolik", 
        description: error.message || "Foydalanuvchi qo'shishda xatolik",
        variant: "destructive"
      });
    }
  });

  const handleSubmit = () => {
    if (!formData.phone || !formData.password || !formData.fullName) {
      toast({ 
        title: "Xatolik", 
        description: "Barcha maydonlarni to'ldiring",
        variant: "destructive"
      });
      return;
    }
    createMutation.mutate(formData);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold" data-testid="text-page-title">Foydalanuvchilar</h1>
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
            <div className="space-y-4">
              <div>
                <Label>To'liq ism</Label>
                <Input
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  placeholder="Ism Familiya"
                  data-testid="input-user-fullname"
                />
              </div>
              <div>
                <Label>Telefon raqam</Label>
                <Input
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+998901234567"
                  data-testid="input-user-phone"
                />
              </div>
              <div>
                <Label>Parol</Label>
                <Input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="Parol"
                  data-testid="input-user-password"
                />
              </div>
              <div>
                <Label>Rol</Label>
                <Select value={formData.role} onValueChange={(value) => setFormData({ ...formData, role: value })}>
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
              <Button 
                onClick={handleSubmit} 
                className="w-full" 
                data-testid="button-save-user"
                disabled={createMutation.isPending}
              >
                {createMutation.isPending ? "Saqlanmoqda..." : "Saqlash"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <p className="text-muted-foreground" data-testid="text-loading">Yuklanmoqda...</p>
        </div>
      ) : users && users.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {users.map((user: any) => (
            <Card key={user.id} className="hover-elevate" data-testid={`card-user-${user.id}`}>
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <Avatar>
                    <AvatarFallback>
                      {user.fullName.split(' ').map((n: string) => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="truncate" data-testid={`text-user-name-${user.id}`}>{user.fullName}</p>
                    <p className="text-sm text-muted-foreground truncate" data-testid={`text-user-phone-${user.id}`}>
                      {user.phone}
                    </p>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <Badge variant={roleBadgeVariants[user.role]} data-testid={`badge-role-${user.id}`}>
                    {user.role === "super_admin" && <Shield className="w-3 h-3 mr-1" />}
                    {roleLabels[user.role]}
                  </Badge>
                  {user.isActive ? (
                    <span className="text-xs text-green-600 dark:text-green-400" data-testid={`text-status-${user.id}`}>
                      Aktiv
                    </span>
                  ) : (
                    <span className="text-xs text-red-600 dark:text-red-400" data-testid={`text-status-${user.id}`}>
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
