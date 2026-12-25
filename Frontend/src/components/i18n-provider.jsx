import { useCallback, useEffect, useMemo, useState } from "react";
import { Direction } from "radix-ui";
import { I18nContext } from "@/hooks/use-i18n";
import { messages } from "@/lib/messages";
import { readStored, store } from "@/lib/storage";

const STORAGE_KEY = "atheer-language";
const DEFAULT_LANGUAGE = "ar";
// What the backend stores when a stream is created without a name
const BACKEND_DEFAULT_NAME = "Untitled Stream";

const readLanguage = () => {
  const stored = readStored(STORAGE_KEY);
  return messages[stored] ? stored : DEFAULT_LANGUAGE;
};

export function I18nProvider({ children }) {
  const [language, setLanguage] = useState(readLanguage);
  const dir = language === "ar" ? "rtl" : "ltr";

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = dir;
    store(STORAGE_KEY, language);
  }, [language, dir]);

  const t = useCallback(
    (key, values = {}) => {
      let text = messages[language][key];
      if (typeof text === "object") {
        const category =
          values.count === 0
            ? "zero"
            : new Intl.PluralRules(language).select(values.count);
        text = text[category] ?? text.other;
      }
      return Object.entries(values).reduce(
        (result, [name, value]) => result.replaceAll(`{${name}}`, value),
        text ?? key,
      );
    },
    [language],
  );

  const value = useMemo(() => {
    // Western digits in both languages, matching the clock and the addresses
    const locale = language === "ar" ? "ar-EG-u-nu-latn" : "en-GB";
    const formatter = new Intl.DateTimeFormat(locale, {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });

    return {
      language,
      dir,
      t,
      toggleLanguage: () =>
        setLanguage((current) => (current === "ar" ? "en" : "ar")),
      formatDate: (date) => formatter.format(new Date(date)),
      streamName: (stream) =>
        !stream.name || stream.name === BACKEND_DEFAULT_NAME
          ? t("untitled")
          : stream.name,
    };
  }, [language, dir, t]);

  return (
    <I18nContext.Provider value={value}>
      <Direction.Provider dir={dir}>{children}</Direction.Provider>
    </I18nContext.Provider>
  );
}
