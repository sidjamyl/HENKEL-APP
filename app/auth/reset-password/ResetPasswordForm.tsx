"use client";

import type React from "react";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, CheckCircle, Eye, EyeOff, Lock } from "lucide-react";
import { toast } from "sonner";

import { BrandLogo } from "@/components/branding/brand-logo";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authApi } from "@/lib/api-utils";
import { getBrandCopyright } from "@/lib/branding";

export default function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token") || "";

  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setIsLoading(true);

    try {
      const data = await authApi.resetPassword(token, password);
      setMessage(data.message);
      toast.success("Mot de passe réinitialisé avec succès");
    } catch (error: any) {
      setError(error.data?.error || "Une erreur technique est survenue. Veuillez réessayer.");
      toast.error(
        "La réinitialisation du mot de passe a échoué. Le lien est peut-être expiré. Demandez un nouveau lien depuis la page de connexion.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  if (message) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[var(--brand-surface)] to-[var(--brand-surface-alt)] p-4">
        <div className="w-full max-w-md">
          <Card className="border-none shadow-xl">
            <CardHeader className="space-y-4 text-center">
              <div className="mb-6 flex justify-center">
                <div className="relative h-24 w-60">
                  <BrandLogo fill priority className="object-contain" />
                </div>
              </div>
              <div className="mb-4 flex justify-center">
                <div className="rounded-full bg-green-100 p-3">
                  <CheckCircle className="h-8 w-8 text-green-600" />
                </div>
              </div>
              <CardTitle className="text-2xl font-bold text-primary">Mot de passe réinitialisé !</CardTitle>
              <CardDescription className="text-muted-foreground">{message}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border border-green-200 bg-green-50 p-4">
                <p className="text-sm text-green-800">
                  Vous pouvez maintenant vous connecter avec votre nouveau mot de passe.
                </p>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col space-y-4">
              <Button className="w-full" onClick={() => router.push("/login")}>
                Se connecter
              </Button>
              <p className="text-center text-sm text-muted-foreground">{getBrandCopyright()}</p>
            </CardFooter>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[var(--brand-surface)] to-[var(--brand-surface-alt)] p-4">
      <div className="w-full max-w-md">
        <Card className="border-none shadow-xl">
          <CardHeader className="space-y-4 text-center">
            <div className="mb-6 flex justify-center">
              <div className="relative h-24 w-60">
                <BrandLogo fill priority className="object-contain" />
              </div>
            </div>
            <CardTitle className="text-2xl font-bold text-primary">Nouveau mot de passe</CardTitle>
            <CardDescription className="text-muted-foreground">
              Choisissez un nouveau mot de passe sécurisé pour votre compte.
            </CardDescription>
          </CardHeader>

          <CardContent>
            {error && <div className="mb-4 rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="password">Nouveau mot de passe</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    className="pl-10"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3 text-muted-foreground transition-colors hover:text-foreground"
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Le mot de passe doit contenir au moins 6 caractères.
                </p>
              </div>

              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? "Réinitialisation en cours..." : "Réinitialiser"}
              </Button>
            </form>
          </CardContent>

          <CardFooter className="flex flex-col space-y-4">
            <Link href="/login" className="flex items-center text-sm text-primary hover:underline">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Retour à la connexion
            </Link>
            <p className="text-center text-sm text-muted-foreground">{getBrandCopyright()}</p>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
