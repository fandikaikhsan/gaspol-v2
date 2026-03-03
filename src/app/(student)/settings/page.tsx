"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { LogOut, User, Target, BookOpen } from "lucide-react";

export default function SettingsPage() {
  const supabase = createClient();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleSignOut = async () => {
    setLoading(true);
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-surface-cream p-4 pb-20 space-y-4">
      <h1 className="text-2xl font-bold text-ink-primary">Pengaturan</h1>

      {/* Profile Section */}
      <Card className="border-2 border-border-default shadow-card">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center gap-2">
            <User className="h-5 w-5" />
            Profil
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <Label className="text-ink-secondary text-sm">Nama</Label>
            <p className="text-ink-primary font-medium">-</p>
          </div>
          <div>
            <Label className="text-ink-secondary text-sm">Email</Label>
            <p className="text-ink-primary font-medium">-</p>
          </div>
        </CardContent>
      </Card>

      {/* Exam Preferences */}
      <Card className="border-2 border-border-default shadow-card">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center gap-2">
            <Target className="h-5 w-5" />
            Preferensi Ujian
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <Label className="text-ink-secondary text-sm">Jenis Ujian</Label>
            <p className="text-ink-primary font-medium">-</p>
          </div>
          <div>
            <Label className="text-ink-secondary text-sm">Target Skor</Label>
            <p className="text-ink-primary font-medium">-</p>
          </div>
        </CardContent>
      </Card>

      {/* Study Stats */}
      <Card className="border-2 border-border-default shadow-card">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            Statistik Belajar
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-ink-secondary text-sm">Total Poin</Label>
              <p className="text-ink-primary font-bold text-xl">-</p>
            </div>
            <div>
              <Label className="text-ink-secondary text-sm">Streak</Label>
              <p className="text-ink-primary font-bold text-xl">-</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Separator />

      {/* Sign Out */}
      <Button
        variant="outline"
        className="w-full border-2 border-error text-error hover:bg-error/10"
        onClick={handleSignOut}
        disabled={loading}
      >
        <LogOut className="h-4 w-4 mr-2" />
        {loading ? "Keluar..." : "Keluar"}
      </Button>
    </div>
  );
}
