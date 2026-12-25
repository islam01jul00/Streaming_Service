import { useState } from "react";
import { toast } from "sonner";
import { UserAvatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { useAuth } from "@/hooks/use-auth";
import { useFieldErrors } from "@/hooks/use-field-errors";
import { useI18n } from "@/hooks/use-i18n";
import { usePageTitle } from "@/hooks/use-page-title";
import { updateUserProfile } from "@/lib/api";

export function Profile() {
  const { t } = useI18n();
  const { user, updateUser } = useAuth();
  const [avatarUrl, setAvatarUrl] = useState(user.avatarUrl ?? "");
  const { validate, clearError, errorFor } = useFieldErrors();
  const [saving, setSaving] = useState(false);

  usePageTitle(t("accountTitle"));

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate(event.currentTarget)) return;

    setSaving(true);
    try {
      const updated = await updateUserProfile({ avatarUrl: avatarUrl.trim() });
      updateUser(updated.user);
      toast.success(t("pictureSaved"));
    } catch (error) {
      // An expired session is handled by the auth provider
      if (error.status !== 401) toast.error(t("pictureFailed"));
    } finally {
      setSaving(false);
    }
  };

  const section =
    "grid gap-x-10 gap-y-5 border-t border-primary py-8 md:grid-cols-[14rem_minmax(0,1fr)]";

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-8">
      <h1 className="display mb-8 text-5xl text-primary">
        {t("accountTitle")}
      </h1>

      <section className={section}>
        <h2 className="display text-2xl">{t("pictureTitle")}</h2>
        <form
          noValidate
          onSubmit={handleSubmit}
          onChange={clearError}
          className="grid gap-5"
        >
          {/* Previews the address as it is typed */}
          <UserAvatar
            user={{ ...user, avatarUrl: avatarUrl.trim() }}
            className="size-24 text-4xl"
          />
          <Field
            label={t("pictureLabel")}
            hint={t("pictureHint")}
            error={errorFor("avatarUrl")}
            name="avatarUrl"
            type="url"
            dir="ltr"
            placeholder="https://example.com/me.jpg"
            value={avatarUrl}
            onChange={(event) => setAvatarUrl(event.target.value)}
          />
          <div>
            <Button type="submit" disabled={saving}>
              {t(saving ? "saving" : "save")}
            </Button>
          </div>
        </form>
      </section>

      <section className={section}>
        <h2 className="display text-2xl">{t("detailsTitle")}</h2>
        <div className="grid gap-5">
          <dl className="grid gap-4">
            {[
              [t("username"), user.username],
              [t("email"), user.email],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="text-lg font-semibold break-all">
                  <bdi>{value}</bdi>
                </dd>
              </div>
            ))}
          </dl>
          <p className="text-muted-foreground">{t("detailsHint")}</p>
        </div>
      </section>
    </div>
  );
}
