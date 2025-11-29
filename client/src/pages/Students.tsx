import React, { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Users, Plus } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Student = {
  id: string;
  firstName: string;
  lastName: string;
  parentPhone: string;
  photoUrl?: string | null;
};

export default function Students() {
  const { user, token } = useAuth();
  const queryClient = useQueryClient();

  const { data: students = [], isLoading } = useQuery<Student[]>({
    queryKey: ["/api/students/class", user?.classId],
    enabled: !!user?.classId,
    queryFn: async () => {
      const res = await fetch(`/api/students/class/${user?.classId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Students yuklanmadi");
      return res.json();
    },
  });

  const addStudentMutation = useMutation({
    mutationFn: async (payload: any) => {
      const res = await fetch("/api/students", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const txt = await res.text();
        throw new Error(txt || "Xatolik");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/students/class", user?.classId] });
    },
  });

  // photo upload
  const uploadMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const res = await fetch("/api/students/upload-photo", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      if (!res.ok) throw new Error("Rasm yuklanmadi");
      return res.json();
    },
  });

    const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ firstName: "", lastName: "", parentPhone: "" });
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const resetForm = () => {
    setForm({ firstName: "", lastName: "", parentPhone: "" });
    setPhotoFile(null);
    setPhotoPreview(null);
  };

  const handleFile = (f?: File) => {
    if (!f) return setPhotoPreview(null);
    setPhotoFile(f);
    const url = URL.createObjectURL(f);
    setPhotoPreview(url);
  };

  const handleSubmit = async () => {
    if (!form.firstName.trim() || !form.lastName.trim() || !form.parentPhone.trim()) {
      alert("Iltimos, barcha maydonlarni to'ldiring");
      return;
    }

    try {
      setIsSubmitting(true);

      let photoUrl: string | undefined = undefined;
      if (photoFile) {
        const fd = new FormData();
        fd.append("photo", photoFile);
        const uploaded = await uploadMutation.mutateAsync(fd);
        photoUrl = uploaded.url;
      }

      await addStudentMutation.mutateAsync({
        firstName: form.firstName,
        lastName: form.lastName,
        parentPhone: form.parentPhone,
        classId: user?.classId,
        photoUrl,
      });

      resetForm();
      setOpen(false);
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Xatolik yuz berdi");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">O'quvchilar</h1>
        <Button onClick={() => setOpen(true)}>
          <Plus className="w-4 h-4 mr-2" /> O'quvchi qo'shish
        </Button>
      </div>

      {isLoading ? (
        <p>Yuklanmoqda...</p>
      ) : students && students.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {students.map((student) => (
            <Card key={student.id} className="hover-elevate">
              <CardContent className="pt-6 flex items-center gap-4">
                <Avatar>
                  {student.photoUrl ? (
                    <AvatarImage src={student.photoUrl} />
                  ) : (
                    <AvatarFallback>
                      {student.firstName[0]}{student.lastName[0]}
                    </AvatarFallback>
                  )}
                </Avatar>
                <div>
                  <p className="font-medium">{student.firstName} {student.lastName}</p>
                  <p className="text-sm text-muted-foreground">{student.parentPhone}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <div className="mx-auto w-16 h-16 rounded-full flex items-center justify-center mb-4">
              <Users className="w-8 h-8 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground">O'quvchilar topilmadi</p>
          </CardContent>
        </Card>
      )}

      {/* Modal - simple inline */}
      {open && (
        <div className="fixed inset-0 bg-background/40 flex items-center justify-center z-40">
          <div className="bg-background p-6 rounded shadow max-w-md w-full">
            <h2 className="text-lg font-semibold mb-4">Yangi o'quvchi qo'shish</h2>

            <div className="space-y-3">
              <div>
                <Label>Ismi</Label>
                <Input value={form.firstName} onChange={e => setForm({...form, firstName: e.target.value})} />
              </div>
              <div>
                <Label>Familiyasi</Label>
                <Input value={form.lastName} onChange={e => setForm({...form, lastName: e.target.value})} />
              </div>
              <div>
                <Label>Ota-ona telefoni</Label>
                <Input value={form.parentPhone} onChange={e => setForm({...form, parentPhone: e.target.value})} />
              </div>

              <div>
                <Label>Rasm (ixtiyoriy)</Label>
                <input type="file" accept="image/*" onChange={e => handleFile(e.target.files?.[0])} />
                {photoPreview && (
                  <div className="mt-2">
                    <img src={photoPreview} className="w-28 h-28 object-cover rounded" alt="preview" />
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 mt-4">
                <Button variant="ghost" onClick={() => { setOpen(false); resetForm(); }}>Bekor qilish</Button>
                <Button onClick={handleSubmit} disabled={isSubmitting}>{isSubmitting ? 'Saqlanmoqda...' : 'Saqlash'}</Button>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
