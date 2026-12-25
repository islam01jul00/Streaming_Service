import { Course } from "@/components/brand/Course";
import { Terrain } from "@/components/brand/Terrain";
import { NOT_RUN, useCourseLabels } from "@/hooks/use-course-labels";
import { useI18n } from "@/hooks/use-i18n";
import { usePageTitle } from "@/hooks/use-page-title";

/** The form on one side, and on the other the course a broadcast will run. */
export function AuthLayout({ title, children }) {
  const { t } = useI18n();
  const labels = useCourseLabels();

  usePageTitle(title);

  return (
    <div className="flex flex-col-reverse lg:grid lg:min-h-[calc(100dvh-4rem-1px)] lg:grid-cols-[minmax(0,9fr)_minmax(0,11fr)]">
      <div className="flex items-center justify-center px-4 py-10 sm:px-8">
        <div className="grid w-full max-w-md gap-7">
          <div>
            <h1 className="display text-5xl text-primary">{title}</h1>
            <p className="mt-1 text-lg">{t("authPitch")}</p>
          </div>
          {children}
        </div>
      </div>
      <div className="map-edge relative max-lg:h-52 max-lg:border-b max-lg:border-primary">
        <div className="absolute inset-0">
          <Terrain seed="atheer" className="absolute inset-0" />
          <Course reached={NOT_RUN} labels={labels} className="lg:start-20" />
        </div>
      </div>
    </div>
  );
}
