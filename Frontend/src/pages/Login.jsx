import { Link, Navigate, useLocation } from "react-router-dom";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { FormError } from "@/components/layout/FormError";
import { Button } from "@/components/ui/button";
import { Field, PasswordField } from "@/components/ui/field";
import { useAuth } from "@/hooks/use-auth";
import { useAuthForm } from "@/hooks/use-auth-form";
import { useI18n } from "@/hooks/use-i18n";
import { signIn } from "@/lib/api";

export function Login() {
  const { t } = useI18n();
  const { user } = useAuth();
  const { state } = useLocation();
  const { formProps, submitting, error, errorFor } = useAuthForm(signIn);

  // Also what happens after signing in: back to where they were going
  if (user) return <Navigate to={state?.from ?? "/"} replace />;

  return (
    <AuthLayout title={t("signInTitle")}>
      <form {...formProps} className="grid gap-5">
        <FormError>{error}</FormError>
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
          autoComplete="current-password"
          required
        />
        <Button type="submit" className="min-h-12" disabled={submitting}>
          {t(submitting ? "signingIn" : "signIn")}
        </Button>
      </form>
      <p>
        {t("noAccount")}{" "}
        <Link to="/signup" state={state} className="text-link">
          {t("signUpLink")}
        </Link>
      </p>
    </AuthLayout>
  );
}
