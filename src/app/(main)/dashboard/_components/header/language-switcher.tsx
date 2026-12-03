"use client";

import { Check, Languages } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTranslation } from "@/lib/i18n/i18n-context";

export function LanguageSwitcher() {
  const { locale, setLocale } = useTranslation();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="h-8 gap-1.5 px-2 font-semibold text-muted-foreground text-xs hover:text-foreground"
          aria-label="Changer de langue / Switch language"
        >
          <Languages className="size-4 text-primary" />
          <span className="uppercase">{locale}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-40">
        <DropdownMenuItem
          onClick={() => setLocale("fr")}
          className={`flex cursor-pointer items-center justify-between text-xs ${
            locale === "fr" ? "font-bold text-primary" : ""
          }`}
        >
          <span>Français (FR)</span>
          {locale === "fr" && <Check className="size-3.5 text-primary" />}
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => setLocale("en")}
          className={`flex cursor-pointer items-center justify-between text-xs ${
            locale === "en" ? "font-bold text-primary" : ""
          }`}
        >
          <span>English (EN)</span>
          {locale === "en" && <Check className="size-3.5 text-primary" />}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
