import { useState } from "react";
import { useI18n } from "@/hooks/use-i18n";

const findProblem = ({ type, validity }) => {
  if (validity.tooShort) return "errorPASSWORD_TOO_SHORT";
  if (validity.typeMismatch)
    return type === "url" ? "urlInvalid" : "errorEMAIL_INVALID";
  return "fieldRequired";
};

// The browser accepts a required field with only spaces in it
const isBlank = ({ type, required, value }) =>
  required && type !== "password" && !value.trim();

/**
 * Validation messages in the app's language, which the browser's own are not.
 * For a form with `noValidate` whose inputs have names.
 */
export function useFieldErrors() {
  const { t } = useI18n();
  const [errors, setErrors] = useState({});

  /** Show message keys by input name, and go to the first of those inputs. */
  const showErrors = (form, next) => {
    setErrors(next);
    [...form.elements].find(({ name }) => next[name])?.focus();
  };

  /** Whether the form can be sent. If not, says why. */
  const validate = (form) => {
    const invalid = [...form.elements].filter(
      (input) => input.name && (!input.validity.valid || isBlank(input)),
    );
    showErrors(
      form,
      Object.fromEntries(
        invalid.map((input) => [input.name, findProblem(input)]),
      ),
    );
    return invalid.length === 0;
  };

  /** For the form's `onChange`: an input being corrected is no longer wrong. */
  const clearError = ({ target }) =>
    setErrors((current) => ({ ...current, [target.name]: undefined }));

  const errorFor = (name) => errors[name] && t(errors[name]);

  return { validate, showErrors, clearError, errorFor };
}
