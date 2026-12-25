import { Languages, LogOut, Moon, Sun, UserRound } from "lucide-react";
import { Link } from "react-router-dom";
import { UserAvatar } from "@/components/ui/avatar";
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuLabel,
  MenuSeparator,
  MenuTrigger,
} from "@/components/ui/menu";
import { useI18n } from "@/hooks/use-i18n";
import { useTheme } from "@/hooks/use-theme";

export function AccountMenu({ user, onSignOut }) {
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
