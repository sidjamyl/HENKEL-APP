"use client";

import { useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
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
      const checkData = await authApi.checkUser(email);

      if (!checkData.exists) {
        toast.error("Aucun compte n'est associé à cette adresse e-mail");
        setIsLoading(false);
        return;
      }

      if (checkData.exists && !checkData.active) {
        toast.error("Ce compte a été désactivé. Veuillez contacter un administrateur.");
        setIsLoading(false);
        return;
      }

      await signIn("email", {
        email,
        redirect: false,
        callbackUrl: "/dashboard",
      });

      setEmail("");
      setEmailSent(true);
      toast.success("Un lien de réinitialisation a été envoyé à votre adresse e-mail");
    } catch (error) {
      console.error("Error in password reset flow:", error);
      toast.error("L'envoi du lien de réinitialisation a échoué. Vérifiez votre connexion internet et réessayez.");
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
              {emailSent ? "Vérifiez votre e-mail" : "Mot de passe oublié"}
            </CardTitle>
            <CardDescription>
              {emailSent
                ? "Si un compte existe avec cette adresse, vous recevrez un lien de réinitialisation."
                : "Entrez votre adresse e-mail pour recevoir un lien de réinitialisation."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!emailSent ? (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">E-mail</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="votre.email@exemple.com"
                      className="pl-10"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Envoi en cours...
                    </>
                  ) : (
                    "Envoyer le lien"
                  )}
                </Button>
              </form>
            ) : (
              <div className="space-y-4 py-4">
                <div className="rounded-lg bg-[var(--brand-surface)] p-4">
                  <p className="text-center text-sm">
                    Si un compte existe avec cette adresse e-mail, vous recevrez un lien de réinitialisation de mot de
                    passe.
                    <br />
                    <br />
                    Vérifiez votre boîte de réception et vos spams.
                  </p>
                </div>
                <Button className="w-full" onClick={() => setEmailSent(false)} variant="outline">
                  Retour
                </Button>
              </div>
            )}
          </CardContent>
          <CardFooter className="flex flex-col space-y-2 text-center text-sm">
            <div className="flex justify-center">
              <Link href="/login" className="flex items-center text-sm text-muted-foreground hover:text-primary">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Retour à la connexion
              </Link>
            </div>
            <p className="text-muted-foreground">{getBrandCopyright()}</p>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
