import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { School as SchoolIcon, Plus } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useEffect, useRef, useState } from "react";

export default function Schools() {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    code: "",
    address: "",
    provinceId: "",
  });
  const modalRef = useRef<HTMLDivElement | null>(null);

  // Fetch schools (explicit queryFn)
  const {
    data: schools = [],
    isLoading,
    isFetching,
    isError,
    error,
  } = useQuery({
    queryKey: ["/api/schools"],
    queryFn: async () => {
      return await apiRequest("GET", "/api/schools");
    },
    staleTime: 60_000,
    retry: 1,
  });

  // Create
  const createMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/schools", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/schools"] });
      toast({ title: "Muvaffaqiyatli!", description: "Maktab qo'shildi" });
      handleClose();
    },
    onError: (err: any) => {
      console.error("POST /api/schools error:", err);
      toast({
        title: "Xatolik",
        description: err?.message || "Maktab qo'shishda xatolik",
        variant: "destructive",
      });
    },
  });

  // Update
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      apiRequest("PUT", `/api/schools/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/schools"] });
      toast({ title: "Muvaffaqiyatli!", description: "Maktab yangilandi" });
      handleClose();
    },
    onError: (err: any) => {
      console.error("PUT /api/schools error:", err);
      toast({
        title: "Xatolik",
        description: err?.message || "Maktabni yangilashda xatolik",
        variant: "destructive",
      });
    },
  });

  // Accessibility: close modal on Esc
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };
    if (open) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // Focus first input when modal opens
  useEffect(() => {
    if (open && modalRef.current) {
      const input = modalRef.current.querySelector(
        "input"
      ) as HTMLInputElement | null;
      input?.focus();
    }
  }, [open]);

  const handleClose = () => {
    setOpen(false);
    setFormData({ name: "", code: "", address: "", provinceId: "" });
    setEditingId(null);
  };

  const handleSubmit = () => {
    if (!formData.name.trim()) {
      toast({
        title: "Xatolik",
        description: "Maktab nomini kiriting",
        variant: "destructive",
      });
      return;
    }

    const payload = {
      name: formData.name.trim(),
      code: formData.code?.trim() || null,
      address: formData.address?.trim() || null,
      provinceId: formData.provinceId ? formData.provinceId : null,
    };

    if (editingId) {
      updateMutation.mutate({ id: editingId, data: payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  const handleEdit = (school: any) => {
    setEditingId(school.id);
    setFormData({
      name: school.name ?? "",
      code: school.code ?? "",
      address: school.address ?? "",
      provinceId: school.provinceId ?? "",
    });
    setOpen(true);
  };

  const handleAddNew = () => {
    setEditingId(null);
    setFormData({ name: "", code: "", address: "", provinceId: "" });
    setOpen(true);
  };

  return (
    <div className="min-h-[60vh] p-6 md:p-8 lg:p-10 text-slate-900 dark:text-slate-100 transition-colors">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold" data-testid="text-page-title">
            Maktablar
          </h1>
          <div className="flex items-center gap-3">
            <Button
              onClick={handleAddNew}
              className="flex items-center gap-2"
              aria-label="Maktab qo'shish"
            >
              <Plus className="w-4 h-4" />
              Maktab qo'shish
            </Button>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {isLoading ? (
            <div className="col-span-full">
              <Card>
                <CardContent className="py-8 text-center text-muted-foreground">
                  <p data-testid="text-loading">Yuklanmoqda...</p>
                </CardContent>
              </Card>
            </div>
          ) : isError ? (
            <div className="col-span-full">
              <Card>
                <CardContent className="py-8 text-center text-destructive-foreground">
                  Xatolik yuz berdi:{" "}
                  {(error as any)?.message || "Noma'lum xato"}
                </CardContent>
              </Card>
            </div>
          ) : schools && schools.length > 0 ? (
            schools.map((school: any) => (
              <Card
                key={school.id}
                className="hover:shadow-xl transition-shadow"
                data-testid={`card-school-${school.id}`}
              >
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <SchoolIcon className="w-5 h-5" />
                    <span data-testid={`text-school-name-${school.id}`}>
                      {school.name}
                    </span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {school.code && (
                    <p className="text-sm font-medium mb-2">
                      Kod: {school.code}
                    </p>
                  )}
                  <p
                    className="text-sm text-muted-foreground mb-3"
                    data-testid={`text-school-address-${school.id}`}
                  >
                    {school.address || "Manzil mavjud emas"}
                  </p>
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => handleEdit(school)}>
                      Tahrirlash
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="col-span-full">
              <Card>
                <CardContent className="py-8 text-center text-muted-foreground">
                  Maktablar topilmadi
                </CardContent>
              </Card>
            </div>
          )}
        </div>

        {/* Footer fetch indicator */}
        {isFetching && !isLoading && (
          <div className="mt-4 text-sm text-muted-foreground">
            Maʼlumot yangilanmoqda...
          </div>
        )}
      </div>

      {/* Modal */}
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          aria-hidden={false}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={handleClose}
          />
          <div
            ref={modalRef}
            className="relative z-10 w-full max-w-lg rounded-lg bg-background dark:text-slate-100 p-6 shadow-xl"
          >
            <h2 className="text-xl font-semibold mb-4">
              {editingId ? "Maktabni tahrirlash" : "Yangi maktab qo'shish"}
            </h2>

            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium">
                  Nomi <span className="text-red-500">*</span>
                </label>
                <input
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full rounded-md border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Maktab nomi"
                  autoFocus
                  aria-label="Maktab nomi"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium">Kod</label>
                <input
                  value={formData.code}
                  onChange={(e) =>
                    setFormData({ ...formData, code: e.target.value })
                  }
                  className="w-full rounded-md border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Maktab kodi (ixtiyoriy)"
                  aria-label="Maktab kodi"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium">
                  Manzil
                </label>
                <input
                  value={formData.address}
                  onChange={(e) =>
                    setFormData({ ...formData, address: e.target.value })
                  }
                  className="w-full rounded-md border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Maktab manzili (ixtiyoriy)"
                  aria-label="Maktab manzili"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium">
                  Viloyat ID (ixtiyoriy)
                </label>
                <input
                  value={formData.provinceId}
                  onChange={(e) =>
                    setFormData({ ...formData, provinceId: e.target.value })
                  }
                  className="w-full rounded-md border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="provinceId (serverga yuboriladi)"
                  aria-label="Viloyat ID"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <Button variant="ghost" onClick={handleClose}>
                Bekor qilish
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={
                  createMutation.isLoading ||
                  updateMutation.isLoading ||
                  !formData.name.trim()
                }
              >
                {editingId
                  ? updateMutation.isLoading
                    ? "Saqlanmoqda..."
                    : "Saqlash"
                  : createMutation.isLoading
                  ? "Yaratilmoqda..."
                  : "Yaratish"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
