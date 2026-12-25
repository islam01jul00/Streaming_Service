import { useOwnerPages } from "@/hooks/use-owner-pages";

/** One of the signed-in pages, by name. A failed download reaches the boundary. */
export function OwnerPage({ name }) {
  const { pages, error } = useOwnerPages();
  if (error) throw error;
  if (!pages) return <div className="min-h-dvh" />;

  const Page = pages[name];
  return <Page />;
}
