"use client";

import * as React from "react";

import { ArrowLeft, ArrowRight, Check, CheckCircle2, Languages, Monitor, Moon, Palette, Sun } from "lucide-react";
import { toast } from "sonner";
import { useShallow } from "zustand/react/shallow";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useTranslation } from "@/lib/i18n/i18n-context";
import { THEME_PRESET_OPTIONS, type ThemeMode, type ThemePreset } from "@/lib/preferences/theme";
import { usePreferencesStore } from "@/stores/preferences/preferences-provider";

const ONBOARDING_STORAGE_KEY = "onixe_apprenant_onboarded_v1";

const copyByLocale = {
  fr: {
    badge: "Configuration Initiale",
    title: "Bienvenue sur Onixe Apprenant",
    subtitle: "Configurez votre langue, votre mode d'affichage et l'ambiance visuelle de votre espace d'étude.",
    stepLang: "Langue de base",
    langPrompt: "Sélectionnez la langue principale de votre espace apprenant :",
    langFr: "Français",
    langFrDesc: "Interface, parcours, bulletins et notifications en français.",
    langEn: "English",
    langEnDesc: "Full learner dashboard interface, courses and notifications in English.",
    stepTheme: "Thème & Ambiance",
    themePrompt: "Personnalisez l'ambiance visuelle et le mode d'affichage :",
    modeLight: "Clair",
    modeDark: "Sombre",
    modeSystem: "Système",
    presetLabel: "Palette de couleurs de l'interface",
    back: "Précédent",
    next: "Suivant",
    finish: "Enregistrer & Accéder à l'espace",
    successNotice: "Préférences enregistrées ! Bienvenue sur Onixe Apprenant.",
  },
  en: {
    badge: "Initial Setup",
    title: "Welcome to Onixe Apprenant",
    subtitle: "Configure your language, display mode, and visual theme for your learning workspace.",
    stepLang: "Primary Language",
    langPrompt: "Select the primary language for your learner workspace:",
    langFr: "Français",
    langFrDesc: "Interface, courses, gradebook, and notifications in French.",
    langEn: "English",
    langEnDesc: "Full learner dashboard interface, courses and notifications in English.",
    stepTheme: "Theme & Appearance",
    themePrompt: "Customize your visual palette and display mode:",
    modeLight: "Light",
    modeDark: "Dark",
    modeSystem: "System",
    presetLabel: "Interface color palette",
    back: "Back",
    next: "Next",
    finish: "Save & Enter Workspace",
    successNotice: "Preferences saved! Welcome to Onixe Apprenant.",
  },
} as const;

export function OnboardingDialog() {
  const { locale, setLocale } = useTranslation();
  const { themeMode, themePreset, setPreference } = usePreferencesStore(
    useShallow((s) => ({
      themeMode: s.values.theme_mode,
      themePreset: s.values.theme_preset,
      setPreference: s.setPreference,
    })),
  );

  const [isOpen, setIsOpen] = React.useState(false);
  const [step, setStep] = React.useState<1 | 2>(1);

  const copy = copyByLocale[locale];

  React.useEffect(() => {
    if (typeof window === "undefined") return;

    const hasOnboarded = localStorage.getItem(ONBOARDING_STORAGE_KEY);
    if (!hasOnboarded) {
      const timer = setTimeout(() => {
        setIsOpen(true);
      }, 600);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleCompleteOnboarding = () => {
    if (typeof window !== "undefined") {
      localStorage.setItem(ONBOARDING_STORAGE_KEY, "true");
    }

    setIsOpen(false);
    toast.success(copy.successNotice, {
      description: `${locale === "fr" ? "Français" : "English"} — ${themeMode}`,
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="w-[calc(100vw-2rem)] sm:max-w-3xl gap-0 overflow-hidden border-border/80 p-0 shadow-2xl">
        <div className="relative border-b bg-muted/40 p-6">
          <div className="mb-3 flex items-center justify-between">
            <Badge
              variant="outline"
              className="gap-1.5 border-primary/30 bg-primary/10 px-3 py-1 font-medium text-primary"
            >
              <span>{copy.badge}</span>
            </Badge>
            <div className="flex items-center gap-1.5 font-medium text-muted-foreground text-xs">
              <span
                className={`rounded-full px-2 py-0.5 ${step === 1 ? "bg-primary font-semibold text-primary-foreground" : "bg-muted"}`}
              >
                1
              </span>
              <span className="text-muted-foreground/40">/</span>
              <span
                className={`rounded-full px-2 py-0.5 ${step === 2 ? "bg-primary font-semibold text-primary-foreground" : "bg-muted"}`}
              >
                2
              </span>
            </div>
          </div>

          <DialogHeader className="text-left">
            <DialogTitle className="font-bold text-2xl tracking-tight">{copy.title}</DialogTitle>
            <DialogDescription className="text-muted-foreground text-sm">{copy.subtitle}</DialogDescription>
          </DialogHeader>
        </div>

        <div className="flex flex-col md:flex-row">
          <div className="flex w-full shrink-0 flex-row gap-2 border-b bg-muted/20 p-4 md:w-64 md:flex-col md:border-r md:border-b-0">
            <button
              type="button"
              onClick={() => setStep(1)}
              className={`flex items-center gap-3 rounded-lg p-3 text-left transition-all ${
                step === 1
                  ? "border border-primary/20 bg-primary/10 text-primary shadow-xs"
                  : "text-muted-foreground hover:bg-muted/60"
              }`}
            >
              <div
                className={`flex size-8 shrink-0 items-center justify-center rounded-md ${
                  step === 1 ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                }`}
              >
                <Languages className="size-4" />
              </div>
              <div className="hidden md:block">
                <h4 className="font-semibold text-sm">{copy.stepLang}</h4>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setStep(2)}
              className={`flex items-center gap-3 rounded-lg p-3 text-left transition-all ${
                step === 2
                  ? "border border-primary/20 bg-primary/10 text-primary shadow-xs"
                  : "text-muted-foreground hover:bg-muted/60"
              }`}
            >
              <div
                className={`flex size-8 shrink-0 items-center justify-center rounded-md ${
                  step === 2 ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                }`}
              >
                <Palette className="size-4" />
              </div>
              <div className="hidden md:block">
                <h4 className="font-semibold text-sm">{copy.stepTheme}</h4>
              </div>
            </button>
          </div>

          <div className="flex min-h-[290px] min-w-0 flex-1 flex-col justify-between p-6">
            {step === 1 && (
              <div className="space-y-4">
                <p className="text-muted-foreground text-sm">{copy.langPrompt}</p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setLocale("fr")}
                    className={`flex flex-col gap-2 rounded-xl border-2 p-4 text-left transition-all ${
                      locale === "fr"
                        ? "border-primary bg-primary/5 shadow-xs"
                        : "border-border hover:border-border/80 hover:bg-muted/30"
                    }`}
                  >
                    <div className="flex w-full items-center justify-between">
                      <span className="font-semibold text-base">{copy.langFr}</span>
                      {locale === "fr" && <Check className="size-4 text-primary" />}
                    </div>
                    <p className="text-muted-foreground text-xs">{copy.langFrDesc}</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setLocale("en")}
                    className={`flex flex-col gap-2 rounded-xl border-2 p-4 text-left transition-all ${
                      locale === "en"
                        ? "border-primary bg-primary/5 shadow-xs"
                        : "border-border hover:border-border/80 hover:bg-muted/30"
                    }`}
                  >
                    <div className="flex w-full items-center justify-between">
                      <span className="font-semibold text-base">{copy.langEn}</span>
                      {locale === "en" && <Check className="size-4 text-primary" />}
                    </div>
                    <p className="text-muted-foreground text-xs">{copy.langEnDesc}</p>
                  </button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <p className="text-muted-foreground text-sm">{copy.themePrompt}</p>

                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { value: "light", label: copy.modeLight, Icon: Sun },
                      { value: "dark", label: copy.modeDark, Icon: Moon },
                      { value: "system", label: copy.modeSystem, Icon: Monitor },
                    ] as const
                  ).map(({ value, label, Icon }) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setPreference("theme_mode", value as ThemeMode)}
                      className={`flex flex-col items-center gap-2 rounded-xl border-2 p-3 transition-all ${
                        themeMode === value
                          ? "border-primary bg-primary/5 text-primary"
                          : "border-border text-muted-foreground hover:bg-muted/30"
                      }`}
                    >
                      <Icon className="size-4" />
                      <span className="font-medium text-xs">{label}</span>
                    </button>
                  ))}
                </div>

                <div className="space-y-2">
                  <span className="font-medium text-xs text-muted-foreground">{copy.presetLabel}</span>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {THEME_PRESET_OPTIONS.map((preset) => (
                      <button
                        key={preset.value}
                        type="button"
                        onClick={() => setPreference("theme_preset", preset.value as ThemePreset)}
                        className={`flex items-center gap-2 rounded-lg border p-2.5 text-left text-xs transition-all ${
                          themePreset === preset.value
                            ? "border-primary bg-primary/10 font-semibold text-foreground"
                            : "border-border text-muted-foreground hover:bg-muted/40"
                        }`}
                      >
                        <span
                          className="size-3 shrink-0 rounded-full"
                          style={{
                            backgroundColor: themeMode === "dark" ? preset.primary.dark : preset.primary.light,
                          }}
                        />
                        <span className="truncate">{preset.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <DialogFooter className="mt-6 flex flex-row items-center justify-between gap-2 border-t pt-4">
              {step === 2 ? (
                <Button type="button" variant="outline" size="sm" onClick={() => setStep(1)} className="gap-1.5">
                  <ArrowLeft className="size-3.5" />
                  <span>{copy.back}</span>
                </Button>
              ) : (
                <div />
              )}

              {step === 1 ? (
                <Button type="button" size="sm" onClick={() => setStep(2)} className="gap-1.5">
                  <span>{copy.next}</span>
                  <ArrowRight className="size-3.5" />
                </Button>
              ) : (
                <Button type="button" size="sm" onClick={handleCompleteOnboarding} className="gap-2">
                  <CheckCircle2 className="size-4" />
                  <span>{copy.finish}</span>
                </Button>
              )}
            </DialogFooter>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
