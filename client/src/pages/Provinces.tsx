import { useQuery, useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { MapPin, Plus, Pencil } from "lucide-react";

export default function Provinces() {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({ name: "", code: "" });

  const { data: provinces, isLoading } = useQuery({ queryKey: ["/api/provinces"] });

  const createMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/provinces", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/provinces"] });
      toast({ title: "Muvaffaqiyatli!", description: "Viloyat qo'shildi" });
      setOpen(false);
      setFormData({ name: "", code: "" });
      setEditingId(null);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => 
      apiRequest("PUT", `/api/provinces/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/provinces"] });
      toast({ title: "Muvaffaqiyatli!", description: "Viloyat yangilandi" });
      setOpen(false);
      setFormData({ name: "", code: "" });
      setEditingId(null);
    },
  });

  const handleSubmit = () => {
    if (!formData.name) {
      toast({ 
        title: "Xatolik", 
        description: "Viloyat nomini kiriting",
        variant: "destructive"
      });
      return;
    }

    if (editingId) {
      updateMutation.mutate({ id: editingId, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (province: any) => {
    setEditingId(province.id);
    setFormData({ name: province.name, code: province.code || "" });
    setOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold" data-testid="text-page-title">Viloyatlar</h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button 
              data-testid="button-add-province"
              onClick={() => {
                setEditingId(null);
                setFormData({ name: "", code: "" });
              }}
            >
              <Plus className="w-4 h-4 mr-2" />
              Viloyat qo'shish
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingId ? "Viloyatni tahrirlash" : "Yangi viloyat"}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>Nomi</Label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Viloyat nomi"
                  data-testid="input-province-name"
                />
              </div>
              <div>
                <Label>Kod</Label>
                <Input
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  placeholder="Viloyat kodi"
                  data-testid="input-province-code"
                />
              </div>
              <Button 
                onClick={handleSubmit} 
                className="w-full" 
                data-testid="button-save-province"
                disabled={createMutation.isPending || updateMutation.isPending}
              >
                {(createMutation.isPending || updateMutation.isPending) ? "Saqlanmoqda..." : "Saqlash"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {isLoading ? (
          <p>Yuklanmoqda...</p>
        ) : provinces && provinces.length > 0 ? (
          provinces.map((province: any) => (
            <Card key={province.id} className="hover-elevate" data-testid={`card-province-${province.id}`}>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-5 h-5" />
                    <span data-testid={`text-province-name-${province.id}`}>{province.name}</span>
                  </div>
                  <Button 
                    size="icon" 
                    variant="ghost"
                    onClick={() => handleEdit(province)}
                    data-testid={`button-edit-province-${province.id}`}
                  >
                    <Pencil className="w-4 h-4" />
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground" data-testid={`text-province-code-${province.id}`}>
                  Kod: {province.code || "N/A"}
                </p>
              </CardContent>
            </Card>
          ))
        ) : (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              Viloyatlar topilmadi
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
