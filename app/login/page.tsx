"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, Lock, Mail, ShieldCheck } from "lucide-react";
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
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { authApi, authCheckRoles } from "@/lib/api-utils";
import { getBrandCopyright } from "@/lib/branding";
import { AvailableRole } from "@/lib/types";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const [step, setStep] = useState<"credentials" | "role-picker">("credentials");
  const [availableRoles, setAvailableRoles] = useState<AvailableRole[]>([]);
  const [selectedRoleId, setSelectedRoleId] = useState<string>("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const checkResult = await authCheckRoles(email, password);

      if (checkResult.hasMultipleRoles) {
        setAvailableRoles(checkResult.availableRoles);
        setSelectedRoleId(String(checkResult.availableRoles[0]?.droits_id || ""));
        setStep("role-picker");
        setIsLoading(false);
        return;
      }

      await performSignIn();
    } catch (error: any) {
      const message = error?.data?.error || "L'adresse e-mail ou le mot de passe est incorrect.";
      setError(message);
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleRoleSelect(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!selectedRoleId) return;

    setIsLoading(true);
    setError("");

    try {
      await performSignIn(Number(selectedRoleId));
    } catch {
      setError("La connexion a échoué. Veuillez réessayer.");
      toast.error("La connexion a échoué en raison d'un problème technique. Veuillez réessayer dans quelques instants.");
    } finally {
      setIsLoading(false);
    }
  }

  async function performSignIn(selectedDroitsId?: number) {
    const credentials: Record<string, string> = {
      email,
      password,
    };

    if (selectedDroitsId) {
      credentials.selectedDroitsId = String(selectedDroitsId);
    }

    const result = await signIn("credentials", {
      redirect: false,
      ...credentials,
    });

    if (result?.error) {
      setError("L'adresse e-mail ou le mot de passe est incorrect.");
      toast.error("L'adresse e-mail ou le mot de passe saisi est incorrect. Vérifiez vos identifiants et réessayez.");
      return;
    }

    const session = await authApi.getSession();

    if (session?.user?.actif === false) {
      setError("Votre compte est inactif. Veuillez contacter l'administrateur.");
      toast.error("Votre compte est inactif. Connexion impossible.");
      await signIn("credentials", { redirect: false, email: "", password: "" });
      return;
    }

    const activeDroitsId = selectedDroitsId || session?.user?.droits_id;
    if (activeDroitsId === 2) {
      router.push(`/passeport/${session.user.id}`);
    } else {
      router.push("/dashboard");
    }

    router.refresh();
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
            <CardTitle className="text-2xl font-bold text-primary">
              {step === "credentials" ? "Connexion" : "Choisir un rôle"}
            </CardTitle>
            <CardDescription className="text-muted-foreground">
              {step === "credentials"
                ? "Connectez-vous à votre compte pour accéder à la plateforme."
                : "Vous disposez de plusieurs rôles. Sélectionnez celui avec lequel vous souhaitez vous connecter."}
            </CardDescription>
          </CardHeader>

          <CardContent>
            {error && (
              <div className="mb-4 rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                {error}
              </div>
            )}

            {step === "credentials" ? (
              <>
                <form onSubmit={handleSubmit} className="space-y-6">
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
                        autoComplete="email"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="password">Mot de passe</Label>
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
                        autoComplete="current-password"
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
                  </div>

                  <div className="flex items-center">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="remember"
                        checked={rememberMe}
                        onCheckedChange={(checked) => setRememberMe(checked === true)}
                      />
                      <Label htmlFor="remember" className="cursor-pointer text-sm font-normal">
                        Se souvenir de moi
                      </Label>
                    </div>
                  </div>

                  <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? "Vérification..." : "Se connecter"}
                  </Button>
                </form>

                <div className="mt-6 space-y-2 rounded-lg border border-[var(--brand-border)] bg-[var(--brand-surface-alt)] p-4 text-center">
                  <p className="text-sm font-semibold text-[var(--brand-primary)]">
                    Première connexion ou mot de passe oublié ?
                  </p>
                  <p className="text-xs leading-relaxed text-[var(--brand-ink)]">
                    Cliquez sur le bouton ci-dessous pour recevoir un e-mail de réinitialisation de mot de passe,
                    à condition que votre adresse e-mail ait déjà été enregistrée dans l&apos;application.
                  </p>
                  <Link href="/auth/forgot-password">
                    <Button
                      variant="outline"
                      className="mt-2 w-full border-[var(--brand-border)] text-[var(--brand-primary)] hover:bg-[var(--brand-surface)] hover:text-[var(--brand-primary)]"
                    >
                      <Mail className="mr-2 h-4 w-4" />
                      Recevoir un lien de réinitialisation
                    </Button>
                  </Link>
                </div>
              </>
            ) : (
              <form onSubmit={handleRoleSelect} className="space-y-6">
                <div className="mb-2 rounded-lg border bg-muted/30 p-3">
                  <p className="text-sm text-muted-foreground">
                    Connecté en tant que <span className="font-medium text-foreground">{email}</span>
                  </p>
                </div>

                <RadioGroup
                  value={selectedRoleId}
                  onValueChange={setSelectedRoleId}
                  className="space-y-3"
                >
                  {availableRoles.map((role) => (
                    <label
                      key={role.droits_id}
                      htmlFor={`role-${role.droits_id}`}
                      className={`flex cursor-pointer items-center gap-3 rounded-lg border p-4 transition-colors hover:bg-accent ${
                        selectedRoleId === String(role.droits_id) ? "border-primary bg-primary/5 ring-1 ring-primary" : ""
                      }`}
                    >
                      <RadioGroupItem value={String(role.droits_id)} id={`role-${role.droits_id}`} />
                      <div className="flex flex-1 items-center gap-2">
                        <ShieldCheck className="h-5 w-5 text-primary" />
                        <div>
                          <p className="text-sm font-medium">{role.label}</p>
                          <p className="text-xs text-muted-foreground">
                            {role.isPrimary ? "Rôle principal" : "Sous-compte"}
                          </p>
                        </div>
                      </div>
                    </label>
                  ))}
                </RadioGroup>

                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1"
                    onClick={() => {
                      setStep("credentials");
                      setError("");
                      setAvailableRoles([]);
                    }}
                    disabled={isLoading}
                  >
                    <ArrowLeft className="mr-1 h-4 w-4" />
                    Retour
                  </Button>
                  <Button type="submit" className="flex-1" disabled={isLoading || !selectedRoleId}>
                    {isLoading ? "Connexion en cours..." : "Continuer"}
                  </Button>
                </div>
              </form>
            )}
          </CardContent>

          <CardFooter className="flex flex-col space-y-2 text-center text-sm">
            <p className="text-muted-foreground">{getBrandCopyright()}</p>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
