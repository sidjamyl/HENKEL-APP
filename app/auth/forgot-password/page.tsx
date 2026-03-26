"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Loader2, Mail } from "lucide-react";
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

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await authApi.forgotPassword(email);

      setEmail("");
      setEmailSent(true);
      toast.success("Un lien de réinitialisation a été envoyé à votre adresse e-mail");
    } catch (error: any) {
      console.error("Error in password reset flow:", error);
      if (error.status === 404 && error.data?.error) {
        toast.error(error.data.error);
      } else {
        toast.error(error.data?.error || "Erreur lors de l'envoi de l'e-mail");
      }
    } finally {
      setIsLoading(false);
    }
  };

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
            <CardTitle className="text-2xl font-bold text-primary">
              {emailSent ? "Vérifiez votre boîte e-mail" : "Mot de passe oublié ?"}
            </CardTitle>
            <CardDescription className="text-muted-foreground">
              {emailSent
                ? "Un lien de réinitialisation a été envoyé à votre adresse e-mail."
                : "Entrez votre adresse e-mail pour recevoir un lien de réinitialisation."}
            </CardDescription>
          </CardHeader>

          {emailSent ? (
            <CardContent className="text-center">
              <div className="mb-6 flex justify-center">
                <div className="rounded-full bg-primary/10 p-4">
                  <Mail className="h-12 w-12 text-primary" />
                </div>
              </div>

              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Nous avons envoyé un e-mail contenant un lien pour réinitialiser votre mot de passe.
                </p>

                <div className="rounded-lg border border-[var(--brand-border)] bg-[var(--brand-surface)] p-4">
                  <p className="text-sm text-[var(--brand-ink)]">
                    L'e-mail peut prendre quelques minutes pour arriver. Vérifiez également votre dossier de spam
                    si vous ne le trouvez pas.
                  </p>
                </div>
              </div>
            </CardContent>
          ) : (
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Adresse e-mail</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="exemple@email.com"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Envoi en cours...
                    </>
                  ) : (
                    "Envoyer le lien de réinitialisation"
                  )}
                </Button>
              </form>
            </CardContent>
          )}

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
