import { Link, Navigate, useLocation } from "react-router-dom";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { FormError } from "@/components/layout/FormError";
import { Button } from "@/components/ui/button";
import { Field, PasswordField } from "@/components/ui/field";
import { useAuth } from "@/hooks/use-auth";
import { useAuthForm } from "@/hooks/use-auth-form";
import { useI18n } from "@/hooks/use-i18n";
import { signUp } from "@/lib/api";
import { MAX_USERNAME_LENGTH, MIN_PASSWORD_LENGTH } from "@/lib/limits";

export function Signup() {
  const { t } = useI18n();
  const { user } = useAuth();
  const { state } = useLocation();
  const { formProps, submitting, error, errorFor } = useAuthForm(signUp);

  if (user) return <Navigate to={state?.from ?? "/"} replace />;

  return (
    <AuthLayout title={t("signUpTitle")}>
      <form {...formProps} className="grid gap-5">
        <FormError>{error}</FormError>
        <Field
          label={t("username")}
          name="username"
          error={errorFor("username")}
          maxLength={MAX_USERNAME_LENGTH}
          autoComplete="username"
          required
        />
        <Field
          label={t("email")}
          name="email"
          error={errorFor("email")}
          type="email"
          dir="ltr"
          autoComplete="email"
          required
        />
        <PasswordField
          label={t("password")}
          name="password"
          error={errorFor("password")}
          hint={t("passwordHint")}
          minLength={MIN_PASSWORD_LENGTH}
          autoComplete="new-password"
          required
        />
        <Button type="submit" className="min-h-12" disabled={submitting}>
          {t(submitting ? "signingUp" : "signUp")}
        </Button>
      </form>
      <p>
        {t("haveAccount")}{" "}
        <Link to="/login" state={state} className="text-link">
          {t("signInLink")}
        </Link>
      </p>
    </AuthLayout>
  );
}
