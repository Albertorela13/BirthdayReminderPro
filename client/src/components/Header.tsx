import { useState } from "react";
import { useLocation } from "wouter";
import { Menu, X, Plus, Mail, LogOut, Cake, Globe, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useLanguage, Language } from "@/lib/i18n";

interface HeaderProps {
  userEmail: string;
  onLogout: () => void;
  isAdmin?: boolean;
}

function getInitials(email: string): string {
  const name = email.split("@")[0];
  if (name.length >= 2) {
    return name.substring(0, 2).toUpperCase();
  }
  return name.toUpperCase();
}

export default function Header({ userEmail, onLogout, isAdmin }: HeaderProps) {
  const [location, setLocation] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { language, setLanguage, t } = useLanguage();
  const initials = getInitials(userEmail);

  const navItems = [
    { href: "/add", label: t.header.addBirthday, icon: Plus },
    { href: "/email", label: t.header.emailSettings, icon: Mail },
    ...(isAdmin ? [{ href: "/admin", label: language === "es" ? "Admin" : "Admin", icon: Settings }] : []),
  ];

  const isActive = (path: string) => location === path;

  const languageOptions: { value: Language; label: string; flag: string }[] = [
    { value: "es", label: "Español", flag: "🇪🇸" },
    { value: "en", label: "English (UK)", flag: "🇬🇧" },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 md:px-8">
        <button
          onClick={() => setLocation("/")}
          className="flex items-center gap-2 font-semibold text-lg hover-elevate rounded-lg px-2 py-1 -ml-2"
          data-testid="link-home"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <Cake className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="hidden sm:inline">{t.common.appName}</span>
        </button>

        <nav className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => (
            <Button
              key={item.href}
              variant={isActive(item.href) ? "secondary" : "ghost"}
              size="sm"
              className="gap-2"
              onClick={() => setLocation(item.href)}
              data-testid={`nav-${item.label.toLowerCase().replace(/\s+/g, "-")}`}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Button>
          ))}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="gap-2 ml-1" data-testid="button-language">
                <Globe className="h-4 w-4" />
                <span className="text-xs">{language === "es" ? "ES" : "EN"}</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {languageOptions.map((option) => (
                <DropdownMenuItem
                  key={option.value}
                  onClick={() => setLanguage(option.value)}
                  className={language === option.value ? "bg-accent" : ""}
                  data-testid={`language-${option.value}`}
                >
                  <span className="mr-2">{option.flag}</span>
                  {option.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="ml-1" data-testid="button-account">
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                    {initials}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <div className="px-2 py-1.5">
                <p className="text-sm font-medium">{userEmail}</p>
                <p className="text-xs text-muted-foreground">{t.header.yourAccount}</p>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={onLogout}
                className="text-destructive focus:text-destructive"
                data-testid="button-logout"
              >
                <LogOut className="mr-2 h-4 w-4" />
                {t.header.logout}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </nav>

        <Button
          variant="outline"
          size="icon"
          className="md:hidden border-2 border-primary bg-primary/10"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          data-testid="button-mobile-menu"
        >
          {mobileMenuOpen ? (
            <X className="h-6 w-6 text-primary" />
          ) : (
            <Menu className="h-6 w-6 text-primary" />
          )}
        </Button>
      </div>

      {mobileMenuOpen && (
        <div className="border-t-2 border-primary bg-card shadow-lg md:hidden">
          <nav className="mx-auto max-w-6xl px-4 py-4 space-y-2">
            {navItems.map((item) => (
              <button
                key={item.href}
                onClick={() => {
                  setMobileMenuOpen(false);
                  setLocation(item.href);
                }}
                className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-base font-medium transition-colors ${
                  isActive(item.href)
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary/50 hover:bg-secondary"
                }`}
                data-testid={`mobile-nav-${item.label.toLowerCase().replace(/\s+/g, "-")}`}
              >
                <item.icon className="h-5 w-5" />
                {item.label}
              </button>
            ))}

            <div className="border-t border-border pt-3 mt-3">
              <p className="px-4 py-1 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                {t.common.language}
              </p>
              <div className="flex gap-2 px-4 py-2">
                {languageOptions.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => setLanguage(option.value)}
                    className={`flex-1 flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                      language === option.value
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary/50 hover:bg-secondary"
                    }`}
                    data-testid={`mobile-language-${option.value}`}
                  >
                    <span>{option.flag}</span>
                    <span>{option.value === "es" ? "ES" : "EN"}</span>
                  </button>
                ))}
              </div>
            </div>
            
            <div className="border-t border-border pt-3 mt-3">
              <div className="flex items-center gap-3 px-4 py-2">
                <Avatar className="h-10 w-10">
                  <AvatarFallback className="bg-primary text-primary-foreground text-sm">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="text-sm font-medium">{userEmail}</p>
                  <p className="text-xs text-muted-foreground">{t.header.yourAccount}</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onLogout();
                }}
                className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-base font-medium text-destructive bg-destructive/10 hover:bg-destructive/20 transition-colors mt-2"
                data-testid="mobile-button-logout"
              >
                <LogOut className="h-5 w-5" />
                {t.header.logout}
              </button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
