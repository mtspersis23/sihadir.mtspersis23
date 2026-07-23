"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Field,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { loginAction } from "@/src/modules/auth/actions/login.action";

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const res = await loginAction({ email, password });
      if (res.success) {
        router.push("/dashboard");
        router.refresh();
      } else {
        setError(res.error || "Gagal masuk. Silakan coba lagi.");
      }
    } catch (err) {
      console.error(err);
      setError("Terjadi kesalahan koneksi. Silakan hubungi admin.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card className="overflow-hidden p-0 border border-border shadow-md">
        <CardContent className="grid p-0 md:grid-cols-2">
          {/* Form Section */}
          <form onSubmit={handleSubmit} className="p-6 md:p-8 flex flex-col justify-center">
            <FieldGroup className="space-y-4">
              <div className="flex flex-col items-center gap-2 text-center mb-4">
                <h1 className="text-2xl font-bold tracking-tight text-emerald-950">SIHADIR v2.0</h1>
                <p className="text-sm text-muted-foreground max-w-[280px]">
                  Sistem Informasi Data Siswa dan Kehadiran MTs Persis 23
                </p>
              </div>

              {error && (
                <div className="p-3 text-xs font-medium text-red-800 bg-red-50 border border-red-200 rounded-md">
                  {error}
                </div>
              )}

              <Field className="space-y-1">
                <FieldLabel htmlFor="email" className="text-xs font-semibold text-emerald-900">
                  Email
                </FieldLabel>
                <Input
                  id="email"
                  type="email"
                  placeholder="name@sihadir.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isLoading}
                  className="focus-visible:ring-emerald-700"
                />
              </Field>

              <Field className="space-y-1">
                <div className="flex items-center justify-between">
                  <FieldLabel htmlFor="password" className="text-xs font-semibold text-emerald-900">
                    Password
                  </FieldLabel>
                </div>
                <Input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isLoading}
                  className="focus-visible:ring-emerald-700"
                />
              </Field>

              <Field className="pt-2">
                <Button 
                  type="submit" 
                  disabled={isLoading}
                  className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-medium transition-colors"
                >
                  {isLoading ? "Memproses masuk..." : "Masuk"}
                </Button>
              </Field>
            </FieldGroup>
          </form>

          {/* Banner Section */}
          <div className="relative hidden bg-muted md:block select-none pointer-events-none">
            <img
              src="/login_background.png"
              alt="MTS Persis 23 Background"
              className="absolute inset-0 h-full w-full object-cover brightness-[0.95]"
            />
            {/* Emerald overlay */}
            <div className="absolute inset-0 bg-emerald-900/10 mix-blend-multiply" />
          </div>
        </CardContent>
      </Card>
      <div className="px-6 text-center text-xs text-muted-foreground">
        &copy; {new Date().getFullYear()} MTs Persis 23. Hak Cipta Dilindungi.
      </div>
    </div>
  );
}
