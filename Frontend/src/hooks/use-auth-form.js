import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useI18n } from "@/hooks/use-i18n";

const KNOWN_CODES = ["INVALID_CREDENTIALS", "EMAIL_TAKEN", "USERNAME_TAKEN"];

/** Submits a form to `send`, then signs in with what it returns. */
export function useAuthForm(send) {
  const { t } = useI18n();
  const { login } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [errorKey, setErrorKey] = useState(null);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setSubmitting(true);
    setErrorKey(null);

    try {
      const { token, user } = await send(values);
      login(token, user);
    } catch (error) {
      if (KNOWN_CODES.includes(error.code)) setErrorKey(`error${error.code}`);
      else setErrorKey(error.status ? "errorUnknown" : "errorNetwork");
      setSubmitting(false);
    }
  };

  return { handleSubmit, submitting, error: errorKey && t(errorKey) };
}
