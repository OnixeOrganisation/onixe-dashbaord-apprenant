"use client";

import * as React from "react";

import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Camera,
  Check,
  CheckCircle2,
  Loader2,
  Monitor,
  Moon,
  Palette,
  SkipForward,
  Sun,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { useShallow } from "zustand/react/shallow";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { updateStudentProfile } from "@/lib/apprenant.api";
import { useTranslation } from "@/lib/i18n/i18n-context";
import { THEME_PRESET_OPTIONS, type ThemeMode, type ThemePreset } from "@/lib/preferences/theme";
import { useAcademicStore } from "@/stores/academic/academic-store";
import { useApprenantSessionStore } from "@/stores/auth/apprenant-session-store";
import { usePreferencesStore } from "@/stores/preferences/preferences-provider";

const ONBOARDING_STORAGE_KEY = "onixe_apprenant_onboarded_v2";

type StepNumber = 1 | 2 | 3;

export function OnboardingDialog() {
  const { locale, setLocale } = useTranslation();
  const { themeMode, themePreset, setPreference } = usePreferencesStore(
    useShallow((s) => ({
      themeMode: s.values.theme_mode,
      themePreset: s.values.theme_preset,
      setPreference: s.setPreference,
    })),
  );

  const activeEtab = useAcademicStore((s) => s.getActiveEtablissement());
  const activeCohorte = useAcademicStore((s) => s.getActiveCohorte());

  const profile = useApprenantSessionStore((s) => s.profile);
  const onboardingCompleted = useApprenantSessionStore((s) => s.onboardingCompleted);
  const onboardingReopenRequested = useApprenantSessionStore((s) => s.onboardingReopenRequested);
  const completeOnboarding = useApprenantSessionStore((s) => s.completeOnboarding);
  const clearReopenOnboarding = useApprenantSessionStore((s) => s.clearReopenOnboarding);

  const [isOpen, setIsOpen] = React.useState(false);
  const [step, setStep] = React.useState<StepNumber>(1);
  const [isSaving, setIsSaving] = React.useState(false);

  // Etape 1 : Identite obligatoire (premiere invitation au centre)
  const [firstName, setFirstName] = React.useState("");
  const [lastName, setLastName] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [avatarUrl, setAvatarUrl] = React.useState("");

  // Etape 2 : Profil optionnel (skippable)
  const [bio, setBio] = React.useState("");
  const [githubUrl, setGithubUrl] = React.useState("");
  const [linkedinUrl, setLinkedinUrl] = React.useState("");
  const [guardianName, setGuardianName] = React.useState("");
  const [guardianPhone, setGuardianPhone] = React.useState("");
  const [studyGoals, setStudyGoals] = React.useState("");

  // Etape 3 : Preferences & notifications optionnelles (skippable)
  const [notifyDeadlines, setNotifyDeadlines] = React.useState(true);
  const [notifyLiveSessions, setNotifyLiveSessions] = React.useState(true);
  const [notifyGradesAndAnnouncements, setNotifyGradesAndAnnouncements] = React.useState(true);

  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const isIdentityValid = firstName.trim().length >= 2 && lastName.trim().length >= 2;
  const initials = `${firstName.trim().charAt(0)}${lastName.trim().charAt(0)}`.toUpperCase() || "AP";

  React.useEffect(() => {
    if (!profile) return;
    setFirstName((prev) => prev || profile.firstName || "");
    setLastName((prev) => prev || profile.lastName || "");
    setPhone((prev) => prev || profile.phone || "");
    setAvatarUrl((prev) => prev || profile.avatar || "");
    setBio((prev) => prev || profile.bio || "");
    setGithubUrl((prev) => prev || profile.githubUrl || "");
    setLinkedinUrl((prev) => prev || profile.linkedinUrl || "");
    setGuardianName((prev) => prev || profile.guardianName || "");
    setGuardianPhone((prev) => prev || profile.guardianPhone || "");
    setStudyGoals((prev) => prev || profile.studyGoals || "");
    if (profile.preferences) {
      if (typeof profile.preferences.notifyDeadlines === "boolean") {
        setNotifyDeadlines(profile.preferences.notifyDeadlines);
      }
      if (typeof profile.preferences.notifyLiveSessions === "boolean") {
        setNotifyLiveSessions(profile.preferences.notifyLiveSessions);
      }
      if (typeof profile.preferences.notifyGradesAndAnnouncements === "boolean") {
        setNotifyGradesAndAnnouncements(profile.preferences.notifyGradesAndAnnouncements);
      }
    }
  }, [profile]);

  React.useEffect(() => {
    if (typeof window === "undefined" || !profile) return;

    if (onboardingReopenRequested) {
      setStep(1);
      setIsOpen(true);
      return;
    }

    const localFlag = localStorage.getItem(`${ONBOARDING_STORAGE_KEY}_${profile.id}`) === "true";
    if (!onboardingCompleted && !localFlag) {
      const timer = setTimeout(() => {
        setIsOpen(true);
      }, 350);
      return () => clearTimeout(timer);
    }
  }, [profile, onboardingCompleted, onboardingReopenRequested]);

  const handleAvatarSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image trop volumineuse", { description: "Veuillez choisir une image de moins de 2 Mo." });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setAvatarUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const persistAndClose = async () => {
    if (!isIdentityValid) {
      setStep(1);
      toast.error("Informations obligatoires", {
        description: "Veuillez renseigner votre prénom et votre nom (2 caractères minimum).",
      });
      return;
    }

    setIsSaving(true);
    try {
      const updated = await updateStudentProfile({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phone: phone.trim() || undefined,
        avatar: avatarUrl || undefined,
        bio: bio.trim() || undefined,
        githubUrl: githubUrl.trim() || undefined,
        linkedinUrl: linkedinUrl.trim() || undefined,
        guardianName: guardianName.trim() || undefined,
        guardianPhone: guardianPhone.trim() || undefined,
        studyGoals: studyGoals.trim() || undefined,
        onboardingCompleted: true,
        preferences: {
          locale,
          themeMode,
          themePreset,
          notifyDeadlines,
          notifyLiveSessions,
          notifyGradesAndAnnouncements,
        },
      });

      if (typeof window !== "undefined" && profile?.id) {
        localStorage.setItem(`${ONBOARDING_STORAGE_KEY}_${profile.id}`, "true");
      }
      completeOnboarding(updated);
      setIsOpen(false);
      toast.success("Bienvenue dans votre espace apprenant", {
        description: "Votre profil et vos préférences ont bien été enregistrés.",
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Erreur lors de l'enregistrement du profil.";
      toast.error("Sauvegarde impossible", { description: message });
    } finally {
      setIsSaving(false);
    }
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen && !onboardingCompleted && !onboardingReopenRequested) {
      toast.info("Complétez d'abord l'étape 1", {
        description: "Votre prénom et votre nom sont requis pour finaliser votre invitation.",
      });
      return;
    }
    setIsOpen(nextOpen);
    if (!nextOpen && onboardingReopenRequested) {
      clearReopenOnboarding();
    }
  };

  const stepsMeta: { id: StepNumber; title: string; subtitle: string; icon: React.ReactNode }[] = [
    {
      id: 1,
      title: "Identité & Avatar",
      subtitle: "Obligatoire",
      icon: <UserRound className="size-4" />,
    },
    {
      id: 2,
      title: "Profil apprenant",
      subtitle: "Optionnel",
      icon: <Camera className="size-4" />,
    },
    {
      id: 3,
      title: "Préférences",
      subtitle: "Optionnel",
      icon: <Palette className="size-4" />,
    },
  ];

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent
        className="w-[calc(100vw-2rem)] gap-0 overflow-hidden border-border/80 p-0 shadow-2xl sm:max-w-3xl"
        onInteractOutside={(e) => {
          if (!onboardingCompleted && !onboardingReopenRequested) {
            e.preventDefault();
          }
        }}
        onEscapeKeyDown={(e) => {
          if (!onboardingCompleted && !onboardingReopenRequested) {
            e.preventDefault();
          }
        }}
      >
        <div className="border-b bg-muted/40 p-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <Badge variant="outline" className="border-primary/30 bg-primary/10 px-3 py-1 font-medium text-primary">
              Première connexion | {activeEtab.name}
            </Badge>
            <div className="flex items-center gap-1.5 font-medium text-muted-foreground text-xs">
              {([1, 2, 3] as StepNumber[]).map((num) => (
                <React.Fragment key={num}>
                  <span
                    className={`rounded-full px-2 py-0.5 ${
                      step === num ? "bg-primary font-semibold text-primary-foreground" : "bg-muted"
                    }`}
                  >
                    {num}
                  </span>
                  {num < 3 && <span className="text-muted-foreground/40">/</span>}
                </React.Fragment>
              ))}
            </div>
          </div>

          <DialogHeader className="text-left">
            <DialogTitle className="font-bold text-xl tracking-tight sm:text-2xl">
              Finalisez votre invitation apprenant
            </DialogTitle>
            <DialogDescription className="text-muted-foreground text-sm">
              Cohorte assignée : <strong className="text-foreground">{profile?.cohort || activeCohorte.name}</strong>.
              Renseignez votre identité (obligatoire) puis personnalisez votre espace (optionnel).
            </DialogDescription>
          </DialogHeader>
        </div>

        <div className="flex flex-col md:flex-row">
          <div className="flex w-full shrink-0 flex-row gap-2 border-b bg-muted/20 p-4 md:w-60 md:flex-col md:border-r md:border-b-0">
            {stepsMeta.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.id > 1 && !isIdentityValid) {
                    toast.error("Veuillez d'abord renseigner votre prénom et votre nom.");
                    return;
                  }
                  setStep(item.id);
                }}
                className={`flex items-center gap-3 rounded-lg p-3 text-left transition-all ${
                  step === item.id
                    ? "border border-primary/20 bg-primary/10 text-primary shadow-xs"
                    : "text-muted-foreground hover:bg-muted/60"
                }`}
              >
                <div
                  className={`flex size-8 shrink-0 items-center justify-center rounded-md ${
                    step === item.id ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                  }`}
                >
                  {item.icon}
                </div>
                <div className="hidden md:block">
                  <h4 className="font-semibold text-sm">{item.title}</h4>
                  <p className="text-[11px] opacity-80">{item.subtitle}</p>
                </div>
              </button>
            ))}
          </div>

          <div className="flex min-h-[340px] min-w-0 flex-1 flex-col justify-between p-6">
            {step === 1 && (
              <div className="space-y-5">
                <div className="flex items-center gap-4 rounded-xl border border-border/60 bg-muted/20 p-4">
                  <Avatar className="size-16 border-2 border-background shadow-xs">
                    <AvatarImage src={avatarUrl} alt={`${firstName} ${lastName}`.trim() || "Avatar apprenant"} />
                    <AvatarFallback className="bg-primary/10 font-bold text-primary">{initials}</AvatarFallback>
                  </Avatar>
                  <div className="space-y-1.5">
                    <p className="font-semibold text-foreground text-sm">Photo de profil</p>
                    <p className="text-muted-foreground text-xs">JPG, PNG ou WebP (max. 2 Mo). Modifiable plus tard.</p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleAvatarSelected}
                      className="hidden"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-8 gap-1.5 text-xs"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Camera className="size-3.5" />
                      Choisir une photo
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="onb-first-name">
                      Prénom <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="onb-first-name"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="Ex: Aminata"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="onb-last-name">
                      Nom <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="onb-last-name"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="Ex: Diallo"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="onb-phone">Numéro de téléphone (optionnel)</Label>
                  <Input
                    id="onb-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+221 77 123 45 67"
                  />
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="onb-bio">Courte présentation</Label>
                  <Textarea
                    id="onb-bio"
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Parlez brièvement de votre parcours et de vos centres d'intérêt..."
                    className="min-h-[80px] text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="onb-github">Profil GitHub</Label>
                    <Input
                      id="onb-github"
                      value={githubUrl}
                      onChange={(e) => setGithubUrl(e.target.value)}
                      placeholder="https://github.com/..."
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="onb-linkedin">Profil LinkedIn</Label>
                    <Input
                      id="onb-linkedin"
                      value={linkedinUrl}
                      onChange={(e) => setLinkedinUrl(e.target.value)}
                      placeholder="https://linkedin.com/in/..."
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="onb-guardian-name">Contact d&apos;urgence (Nom)</Label>
                    <Input
                      id="onb-guardian-name"
                      value={guardianName}
                      onChange={(e) => setGuardianName(e.target.value)}
                      placeholder="Nom complet"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="onb-guardian-phone">Contact d&apos;urgence (Téléphone)</Label>
                    <Input
                      id="onb-guardian-phone"
                      type="tel"
                      value={guardianPhone}
                      onChange={(e) => setGuardianPhone(e.target.value)}
                      placeholder="+221 ..."
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="onb-goals">Objectif principal de cette formation</Label>
                  <Input
                    id="onb-goals"
                    value={studyGoals}
                    onChange={(e) => setStudyGoals(e.target.value)}
                    placeholder="Ex: Maîtriser le développement fullstack et décrocher un stage"
                  />
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-5">
                <div className="grid grid-cols-2 gap-3">
                  {(
                    [
                      { value: "fr", label: "Français" },
                      { value: "en", label: "English" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setLocale(opt.value)}
                      className={`flex items-center justify-between rounded-lg border p-3 text-sm transition-all ${
                        locale === opt.value
                          ? "border-primary bg-primary/10 font-semibold text-foreground"
                          : "border-border text-muted-foreground hover:bg-muted/30"
                      }`}
                    >
                      <span>{opt.label}</span>
                      {locale === opt.value && <Check className="size-4 text-primary" />}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { value: "light", label: "Clair", Icon: Sun },
                      { value: "dark", label: "Sombre", Icon: Moon },
                      { value: "system", label: "Système", Icon: Monitor },
                    ] as const
                  ).map(({ value, label, Icon }) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setPreference("theme_mode", value as ThemeMode)}
                      className={`flex flex-col items-center gap-1.5 rounded-lg border p-2.5 text-xs transition-all ${
                        themeMode === value
                          ? "border-primary bg-primary/10 font-semibold text-primary"
                          : "border-border text-muted-foreground hover:bg-muted/30"
                      }`}
                    >
                      <Icon className="size-4" />
                      <span>{label}</span>
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {THEME_PRESET_OPTIONS.map((preset) => (
                    <button
                      key={preset.value}
                      type="button"
                      onClick={() => setPreference("theme_preset", preset.value as ThemePreset)}
                      className={`flex items-center gap-2 rounded-lg border p-2 text-left text-xs transition-all ${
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

                <div className="space-y-2.5 rounded-lg border border-border/60 bg-muted/20 p-3.5">
                  <div className="flex items-center gap-2 font-semibold text-foreground text-xs">
                    <Bell className="size-3.5 text-primary" />
                    <span>Notifications recommandées</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Rappels d&apos;échéances et devoirs</span>
                    <Switch checked={notifyDeadlines} onCheckedChange={setNotifyDeadlines} />
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Sessions live et ateliers</span>
                    <Switch checked={notifyLiveSessions} onCheckedChange={setNotifyLiveSessions} />
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Notes et annonces officielles</span>
                    <Switch checked={notifyGradesAndAnnouncements} onCheckedChange={setNotifyGradesAndAnnouncements} />
                  </div>
                </div>
              </div>
            )}

            <DialogFooter className="mt-6 flex flex-row flex-wrap items-center justify-between gap-2 border-t pt-4">
              <div>
                {step > 1 && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setStep((prev) => (prev - 1) as StepNumber)}
                    className="gap-1.5"
                    disabled={isSaving}
                  >
                    <ArrowLeft className="size-3.5" />
                    Précédent
                  </Button>
                )}
              </div>

              <div className="flex items-center gap-2">
                {step === 2 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setStep(3)}
                    className="gap-1.5 text-muted-foreground"
                    disabled={isSaving}
                  >
                    <SkipForward className="size-3.5" />
                    Passer cette étape
                  </Button>
                )}

                {step === 3 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={persistAndClose}
                    className="gap-1.5 text-muted-foreground"
                    disabled={isSaving}
                  >
                    <SkipForward className="size-3.5" />
                    Passer et terminer
                  </Button>
                )}

                {step < 3 ? (
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => {
                      if (step === 1 && !isIdentityValid) {
                        toast.error("Veuillez renseigner votre prénom et votre nom.");
                        return;
                      }
                      setStep((prev) => (prev + 1) as StepNumber);
                    }}
                    className="gap-1.5"
                  >
                    Suivant
                    <ArrowRight className="size-3.5" />
                  </Button>
                ) : (
                  <Button type="button" size="sm" onClick={persistAndClose} className="gap-2" disabled={isSaving}>
                    {isSaving ? <Loader2 className="size-4 animate-spin" /> : <CheckCircle2 className="size-4" />}
                    Enregistrer et accéder
                  </Button>
                )}
              </div>
            </DialogFooter>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
