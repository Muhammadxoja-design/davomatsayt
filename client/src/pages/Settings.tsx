import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Settings as SettingsIcon, User, Lock } from "lucide-react";

export default function Settings() {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold" data-testid="text-page-title">Sozlamalar</h1>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="w-5 h-5" />
            Profil ma'lumotlari
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>To'liq ism</Label>
            <Input value={user?.fullName} disabled data-testid="input-fullname" />
          </div>
          <div>
            <Label>Telefon raqam</Label>
            <Input value={user?.phone} disabled data-testid="input-phone" />
          </div>
          <div>
            <Label>Rol</Label>
            <Input value={user?.role} disabled data-testid="input-role" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lock className="w-5 h-5" />
            Parolni o'zgartirish
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Hozirgi parol</Label>
            <Input type="password" placeholder="•••••••" data-testid="input-current-password" />
          </div>
          <div>
            <Label>Yangi parol</Label>
            <Input type="password" placeholder="•••••••" data-testid="input-new-password" />
          </div>
          <div>
            <Label>Yangi parolni tasdiqlang</Label>
            <Input type="password" placeholder="•••••••" data-testid="input-confirm-password" />
          </div>
          <Button className="w-full" data-testid="button-change-password">
            Parolni o'zgartirish
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
