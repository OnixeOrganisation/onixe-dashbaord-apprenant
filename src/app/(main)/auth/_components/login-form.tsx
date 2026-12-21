"use client";

import * as React from "react";

import { useRouter } from "next/navigation";

import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldContent, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { loginWithPassword } from "@/lib/apprenant.api";
import { useApprenantSessionStore } from "@/stores/auth/apprenant-session-store";

const loginSchema = z.object({
  email: z.email({ message: "Veuillez saisir une adresse e-mail valide." }),
  password: z.string().min(6, { message: "Le mot de passe doit contenir au moins 6 caractères." }),
  remember: z.boolean().optional(),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginForm() {
  const router = useRouter();
  const setSession = useApprenantSessionStore((s) => s.setSession);

  const [showPassword, setShowPassword] = React.useState(false);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      remember: true,
    },
  });

  const isSubmitting = form.formState.isSubmitting;

  React.useEffect(() => {
    try {
      const savedEmail = localStorage.getItem("onixe_apprenant_remembered_email");
      if (savedEmail) {
        form.setValue("email", savedEmail);
      }
    } catch {
      // Ignored if localStorage is unavailable
    }
  }, [form]);

  const onSubmit = async (values: LoginFormValues) => {
    const normalizedEmail = values.email.trim().toLowerCase();
    try {
      if (values.remember) {
        localStorage.setItem("onixe_apprenant_remembered_email", normalizedEmail);
      } else {
        localStorage.removeItem("onixe_apprenant_remembered_email");
      }

      const user = await loginWithPassword(normalizedEmail, values.password);
      setSession(user);

      toast.success("Connexion réussie", {
        description: `Bienvenue ${user.firstName || user.name}.`,
      });
      router.push("/dashboard/accueil");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Identifiants invalides.";
      toast.error("Échec de connexion", { description: message });
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <FieldGroup className="gap-4">
          <Controller
            control={form.control}
            name="email"
            render={({ field, fieldState }) => (
              <Field className="gap-1.5" data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="login-email">Adresse e-mail</FieldLabel>
                <div className="relative">
                  <Mail className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" />
                  <Input
                    {...field}
                    id="login-email"
                    type="email"
                    placeholder="apprenant@onixe.academy"
                    autoComplete="email"
                    disabled={isSubmitting}
                    aria-invalid={fieldState.invalid}
                    className="pl-9"
                  />
                </div>
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="password"
            render={({ field, fieldState }) => (
              <Field className="gap-1.5" data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="login-password">Mot de passe</FieldLabel>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" />
                  <Input
                    {...field}
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    autoComplete="current-password"
                    disabled={isSubmitting}
                    aria-invalid={fieldState.invalid}
                    className="pr-9 pl-9"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                    className="absolute top-2.5 right-3 text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="remember"
            render={({ field }) => (
              <Field orientation="horizontal">
                <Checkbox
                  id="login-remember"
                  checked={Boolean(field.value)}
                  onCheckedChange={(checked) => field.onChange(Boolean(checked))}
                  disabled={isSubmitting}
                />
                <FieldContent>
                  <FieldLabel htmlFor="login-remember" className="font-normal text-muted-foreground text-xs">
                    Mémoriser mon adresse e-mail sur cet appareil
                  </FieldLabel>
                </FieldContent>
              </Field>
            )}
          />
        </FieldGroup>

        <Button className="w-full gap-2" type="submit" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="size-4 animate-spin" />}
          Se connecter
        </Button>
      </form>
    </div>
  );
}
