"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertTriangle } from "lucide-react";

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
import { getBrandCopyright } from "@/lib/branding";

const errorMessages: Record<string, string> = {
  Configuration: "Un problème de configuration du serveur est survenu.",
  AccessDenied: "L'accès à cette ressource vous a été refusé.",
  Verification: "Le lien de vérification a expiré ou a déjà été utilisé.",
  Default: "Une erreur s'est produite lors de l'authentification.",
};

export default function AuthErrorComponent() {
  const searchParams = useSearchParams();
  const error = searchParams.get("error") || "Default";
  const errorMessage = errorMessages[error] || errorMessages.Default;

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
            <CardTitle className="text-2xl font-bold text-destructive">Erreur d'authentification</CardTitle>
            <CardDescription className="text-muted-foreground">
              Un problème est survenu lors de l'authentification.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <div className="mb-6 flex justify-center">
              <div className="rounded-full bg-destructive/10 p-4">
                <AlertTriangle className="h-12 w-12 text-destructive" />
              </div>
            </div>
            <div className="rounded-lg bg-destructive/10 p-4">
              <p className="text-sm text-destructive">{errorMessage}</p>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col space-y-4">
            <Link href="/login">
              <Button className="w-full">Retour à la page de connexion</Button>
            </Link>
            <p className="text-center text-sm text-muted-foreground">{getBrandCopyright()}</p>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
