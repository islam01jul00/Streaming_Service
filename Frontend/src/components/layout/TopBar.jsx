import { Languages, LogOut, Moon, Sun, UserRound } from "lucide-react";
import { Link, NavLink } from "react-router-dom";
import { Logo } from "@/components/brand/Logo";
import { UserAvatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuLabel,
  MenuSeparator,
  MenuTrigger,
} from "@/components/ui/menu";
import { useAuth } from "@/hooks/use-auth";
import { useI18n } from "@/hooks/use-i18n";
import { useTheme } from "@/hooks/use-theme";
import { cn } from "@/lib/utils";

function AccountMenu({ user, onSignOut }) {
  const { t, language, toggleLanguage } = useI18n();
  const { theme, toggleTheme } = useTheme();

  return (
    <Menu>
      <MenuTrigger
        aria-label={t("accountMenu")}
        className="grid size-11 place-items-center rounded-full"
      >
        <UserAvatar user={user} />
      </MenuTrigger>
      <MenuContent>
        <MenuLabel>
          <span className="block font-semibold">{user.username}</span>
          <bdi className="block text-base break-all text-muted-foreground">
            {user.email}
          </bdi>
        </MenuLabel>
        <MenuSeparator />
        <MenuItem asChild>
          <Link to="/profile">
            <UserRound aria-hidden="true" />
            {t("account")}
          </Link>
        </MenuItem>
        {/* On small screens these have no room in the bar */}
        <MenuItem
          className="sm:hidden"
          lang={language === "ar" ? "en" : "ar"}
          onSelect={toggleLanguage}
        >
          <Languages aria-hidden="true" />
          {t("otherLanguage")}
        </MenuItem>
        <MenuItem className="sm:hidden" onSelect={toggleTheme}>
          {theme === "dark" ? <Sun /> : <Moon />}
          {t(theme === "dark" ? "useDay" : "useNight")}
        </MenuItem>
        <MenuItem onSelect={onSignOut}>
          <LogOut aria-hidden="true" className="rtl:-scale-x-100" />
          {t("signOut")}
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}

export function TopBar() {
  const { t, language, toggleLanguage } = useI18n();
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();

  return (
    <header className="border-b border-primary bg-background">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:m-2 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        {t("skipToContent")}
      </a>
      <div className="mx-auto flex min-h-16 max-w-7xl flex-wrap items-center gap-x-2 px-4 sm:gap-x-3 sm:px-8">
        <Link to="/" className="flex min-h-11 items-center rounded-md">
          <Logo />
        </Link>
        {user && (
          <nav
            aria-label={t("navLabel")}
            className="ms-3 flex self-stretch sm:ms-8"
          >
            <NavLink
              to="/"
              end
              className="flex min-h-16 items-center border-b-4 border-transparent px-1 pt-1 font-semibold hover:text-primary aria-[current=page]:border-primary aria-[current=page]:text-primary"
            >
              {t("navStreams")}
            </NavLink>
          </nav>
        )}

        <div className="ms-auto flex items-center gap-1 sm:gap-2">
          <Button
            variant="ghost"
            className={cn("px-3", user && "max-sm:hidden")}
            lang={language === "ar" ? "en" : "ar"}
            onClick={toggleLanguage}
          >
            {t("otherLanguage")}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className={cn(user && "max-sm:hidden")}
            onClick={toggleTheme}
            aria-label={t(theme === "dark" ? "useDay" : "useNight")}
            title={t(theme === "dark" ? "useDay" : "useNight")}
          >
            {theme === "dark" ? <Sun /> : <Moon />}
          </Button>
          {user && <AccountMenu user={user} onSignOut={logout} />}
        </div>
      </div>
    </header>
  );
}
