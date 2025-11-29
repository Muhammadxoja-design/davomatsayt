import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GraduationCap, Plus } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function Classes() {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({ name: "", shiftType: "morning" });
  const modalRef = useRef<HTMLDivElement | null>(null);

  const {
    data: classes = [],
    isLoading,
    isFetching,
    isError,
    error,
  } = useQuery({
    queryKey: ["/api/classes"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/classes");
      return res && res.data ? res.data : res;
    },
    staleTime: 60_000,
    retry: 1,
    onError: (err: any) => {
      console.error("GET /api/classes error:", err);
      toast({
        title: "Xatolik",
        description: err?.message || "Sinflar yuklanmadi",
        variant: "destructive",
      });
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/classes", data);
      return res && res.data ? res.data : res;
    },
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ["/api/classes"] });
      toast({ title: "Muvaffaqiyatli", description: "Sinf qo'shildi" });
      handleClose();
    },
    onError: (err: any) => {
      console.error("POST /api/classes error:", err);
      toast({
        title: "Xatolik",
        description: err?.message || "Sinf qo'shishda xatolik",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };
    if (open) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    if (open && modalRef.current) {
      const input = modalRef.current.querySelector(
        "input"
      ) as HTMLInputElement | null;
      input?.focus();
    }
  }, [open]);

  const handleOpen = () => {
    setFormData({ name: "", shiftType: "morning" });
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setFormData({ name: "", shiftType: "morning" });
  };

  const handleSubmit = () => {
    if (!formData.name.trim()) {
      toast({
        title: "Xatolik",
        description: "Iltimos sinf nomini kiriting",
        variant: "destructive",
      });
      return;
    }

    createMutation.mutate({
      name: formData.name.trim(),
      shiftType: formData.shiftType,
    });
  };

  return (
    <div className="space-y-6 min-h-[60vh] p-6 bg-background dark:text-slate-100 transition-colors">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold" data-testid="text-page-title">
          Sinflar
        </h1>
        <Button
          onClick={handleOpen}
          data-testid="button-add-class"
          className="flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Sinf qo'shish
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {isLoading ? (
          <p data-testid="text-loading">Yuklanmoqda...</p>
        ) : isError ? (
          <Card className="col-span-full">
            <CardContent className="py-8 text-center text-destructive-foreground">
              Xatolik yuz berdi: {(error as any)?.message || "Noma'lum xato"}
            </CardContent>
          </Card>
        ) : classes && classes.length > 0 ? (
          classes.map((cls: any) => (
            <Card
              key={cls.id}
              className="hover-elevate"
              data-testid={`card-class-${cls.id}`}
            >
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <GraduationCap className="w-5 h-5" />
                  <span data-testid={`text-class-name-${cls.id}`}>
                    {cls.name}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Badge variant="outline" data-testid={`badge-shift-${cls.id}`}>
                  {cls.shiftType === "morning"
                    ? "Ertalabki"
                    : "Tushdan keyingi"}
                </Badge>
              </CardContent>
            </Card>
          ))
        ) : (
          <Card className="col-span-full">
            <CardContent className="py-8 text-center text-muted-foreground">
              Sinflar topilmadi
            </CardContent>
          </Card>
        )}
      </div>

      {isFetching && !isLoading && (
        <div className="mt-4 text-sm text-muted-foreground">
          Ma'lumot yangilanmoqda...
        </div>
      )}

      {/* Modal for adding class */}
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          role="dialog"
          aria-modal="true"
        >
          <div className="absolute inset-0 bg-black/50" onClick={handleClose} />
          <div
            ref={modalRef}
            className="relative z-10 w-full max-w-md rounded-lg bg-white dark:bg-slate-800 p-6 shadow-xl"
          >
            <h2 className="text-xl font-semibold mb-4">Yangi sinf qo'shish</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  Sinf nomi <span className="text-red-500">*</span>
                </label>
                <input
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full rounded-md border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Sinf nomi (masalan: 7A)"
                  aria-label="Sinf nomi"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Smena</label>
                <select
                  value={formData.shiftType}
                  onChange={(e) =>
                    setFormData({ ...formData, shiftType: e.target.value })
                  }
                  className="w-full rounded-md border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  aria-label="Smena"
                >
                  <option value="morning">Ertalabki</option>
                  <option value="afternoon">Tushdan keyingi</option>
                </select>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <Button variant="ghost" onClick={handleClose}>
                Bekor qilish
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={createMutation.isLoading || !formData.name.trim()}
              >
                {createMutation.isLoading ? "Yaratilmoqda..." : "Yaratish"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
