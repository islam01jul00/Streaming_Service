import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useFieldErrors } from "@/hooks/use-field-errors";
import { useI18n } from "@/hooks/use-i18n";

// Problems the backend finds with one input
const FIELD_BY_CODE = {
  EMAIL_INVALID: "email",
  EMAIL_TAKEN: "email",
  USERNAME_LENGTH: "username",
  USERNAME_TAKEN: "username",
  PASSWORD_TOO_SHORT: "password",
};

const describe = ({ code, status }) => {
  if (code === "INVALID_CREDENTIALS") return "errorINVALID_CREDENTIALS";
  return status ? "errorUnknown" : "errorNetwork";
};

/**
 * Submits a form to `send`, then signs in with what it returns. Spread
 * `formProps` on the form.
 */
export function useAuthForm(send) {
  const { t } = useI18n();
  const { login } = useAuth();
  const { validate, showErrors, clearError, errorFor } = useFieldErrors();
  const [submitting, setSubmitting] = useState(false);
  const [errorKey, setErrorKey] = useState(null);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    setErrorKey(null);
    if (!validate(form)) return;

    setSubmitting(true);
    try {
      const { token, user } = await send(
        Object.fromEntries(new FormData(form)),
      );
      login(token, user);
    } catch (error) {
      const field = FIELD_BY_CODE[error.code];
      if (field) showErrors(form, { [field]: `error${error.code}` });
      else setErrorKey(describe(error));
      setSubmitting(false);
    }
  };

  return {
    formProps: {
      noValidate: true,
      onSubmit: handleSubmit,
      onChange: clearError,
    },
    submitting,
    error: errorKey && t(errorKey),
    errorFor,
  };
}
