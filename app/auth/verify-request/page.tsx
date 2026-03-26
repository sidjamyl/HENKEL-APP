"use client";

import Link from "next/link";
import { ArrowLeft, MailCheck } from "lucide-react";

import { BrandLogo } from "@/components/branding/brand-logo";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getBrandCopyright } from "@/lib/branding";

export default function VerifyRequest() {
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
            <CardTitle className="text-2xl font-bold text-primary">Vérifiez votre boîte e-mail</CardTitle>
            <CardDescription className="text-muted-foreground">
              Un message contenant un lien vous a été envoyé.
            </CardDescription>
          </CardHeader>

          <CardContent className="text-center">
            <div className="mb-6 flex justify-center">
              <div className="rounded-full bg-primary/10 p-4">
                <MailCheck className="h-12 w-12 text-primary" />
              </div>
            </div>

            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Nous avons envoyé un e-mail contenant un lien de connexion ou de réinitialisation, selon votre demande.
              </p>

              <div className="rounded-lg border border-[var(--brand-border)] bg-[var(--brand-surface)] p-4">
                <p className="text-sm text-[var(--brand-ink)]">
                  L'e-mail peut prendre quelques minutes pour arriver. Vérifiez également votre dossier de spam si vous
                  ne le trouvez pas.
                </p>
              </div>
            </div>
          </CardContent>

          <CardFooter className="flex flex-col space-y-4">
            <Link href="/login" className="flex items-center text-sm text-primary hover:underline">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Retour à la page de connexion
            </Link>
            <p className="text-center text-sm text-muted-foreground">{getBrandCopyright()}</p>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
