"use client";

import * as React from "react";

import { useRouter } from "next/navigation";

import { Loader2, ShieldAlert } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { fetchStudentProfile } from "@/lib/apprenant.api";
import { useApprenantSessionStore } from "@/stores/auth/apprenant-session-store";

export function ApprenantGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const profile = useApprenantSessionStore((s) => s.profile);
  const isHydrated = useApprenantSessionStore((s) => s.isHydrated);
  const setSession = useApprenantSessionStore((s) => s.setSession);
  const clearSession = useApprenantSessionStore((s) => s.clearSession);

  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  React.useEffect(() => {
    let active = true;

    async function verifySession() {
      if (isHydrated && profile) {
        return;
      }
      try {
        const fetchedProfile = await fetchStudentProfile();
        if (!active) return;
        setSession(fetchedProfile);
      } catch (err) {
        if (!active) return;
        clearSession();
        const status = (err as { statusCode?: number })?.statusCode;
        if (status === 401 || status === 403) {
          router.replace("/auth/v2/login");
          return;
        }
        setErrorMessage("Impossible de vérifier votre session pour le moment. Veuillez vous reconnecter.");
      }
    }

    void verifySession();
    return () => {
      active = false;
    };
  }, [isHydrated, profile, setSession, clearSession, router]);

  if (!isHydrated && !errorMessage) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 p-6 text-muted-foreground text-sm">
        <Loader2 className="size-5 animate-spin text-primary" />
        <span>Vérification de votre session apprenant...</span>
      </div>
    );
  }

  if (errorMessage) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-6">
        <Alert variant="destructive" className="max-w-md">
          <ShieldAlert className="h-5 w-5" />
          <AlertTitle>Session inaccessible</AlertTitle>
          <AlertDescription className="mt-2 text-sm leading-relaxed">{errorMessage}</AlertDescription>
        </Alert>
      </div>
    );
  }

  if (!profile || profile.role !== "APPRENANT") {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-6">
        <Alert variant="destructive" className="max-w-md">
          <ShieldAlert className="h-5 w-5" />
          <AlertTitle>Accès restreint | Rôle Apprenant requis</AlertTitle>
          <AlertDescription className="mt-2 text-sm leading-relaxed">
            Cet espace de formation est réservé aux apprenants inscrits. Veuillez contacter l&apos;administration de
            votre établissement si vous pensez qu&apos;il s&apos;agit d&apos;une erreur.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return <>{children}</>;
}
