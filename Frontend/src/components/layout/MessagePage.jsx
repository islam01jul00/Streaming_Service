import { Terrain } from "@/components/brand/Terrain";
import { usePageTitle } from "@/hooks/use-page-title";

/** A page with only something to say, such as an error. */
export function MessagePage({ title, body, children }) {
  usePageTitle(title);

  return (
    <div className="relative grid min-h-[calc(100dvh-4rem-1px)] place-items-center p-4">
      <Terrain seed="message" className="absolute inset-0" />
      <div className="relative grid w-full max-w-md gap-4 rounded-xl border border-primary bg-popover p-7">
        <h1 className="display text-4xl text-primary">{title}</h1>
        <p className="text-lg">{body}</p>
        <div className="flex flex-wrap gap-3">{children}</div>
      </div>
    </div>
  );
}
