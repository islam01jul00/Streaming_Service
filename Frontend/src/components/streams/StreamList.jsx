import { Link } from "react-router-dom";
import { Check, Link as LinkIcon, Trash2 } from "lucide-react";
import { Terrain } from "@/components/brand/Terrain";
import { StatusLabel } from "@/components/streams/StreamStatus";
import { Button } from "@/components/ui/button";
import { useCopy } from "@/hooks/use-copy";
import { useI18n } from "@/hooks/use-i18n";
import { getWatchUrl } from "@/lib/api";

function StreamRow({ stream, onDelete }) {
  const { t, formatDate, streamName } = useI18n();
  const { copy, copied } = useCopy();
  const live = stream.status === "live";
  const name = streamName(stream);

  return (
    <tr className="group/row relative border-t transition-colors hover:bg-tint">
      <td className="py-3 pe-4">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <div className="h-16 w-20 shrink-0 overflow-hidden rounded-lg border sm:w-28">
            <Terrain seed={stream.id} scale={0.45} />
          </div>
          <div className="min-w-0 flex-1 basis-18">
            {/* Stretched over the row, so all of it can be clicked */}
            <Link
              to={`/stream/${stream.id}`}
              className="line-clamp-2 text-lg leading-snug font-semibold break-words after:absolute after:inset-0 group-hover/row:text-primary focus-visible:outline-none focus-visible:after:rounded-lg focus-visible:after:outline-3 focus-visible:after:-outline-offset-3 focus-visible:after:outline-primary"
            >
              {name}
            </Link>
            <div className="mt-1 md:hidden">
              <StatusLabel status={stream.status} />
            </div>
          </div>
        </div>
      </td>
      <td className="hidden pe-4 md:table-cell">
        <StatusLabel status={stream.status} />
      </td>
      <td className="hidden pe-4 text-muted-foreground lg:table-cell">
        {formatDate(stream.createdAt)}
      </td>
      <td className="hidden pe-4 text-muted-foreground xl:table-cell">
        {formatDate(stream.updatedAt)}
      </td>
      <td>
        <div className="relative flex flex-wrap justify-end">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => copy(getWatchUrl(stream.id))}
            aria-label={t("copyLinkNamed", { name })}
            title={t(copied ? "copied" : "copyWatchLink")}
          >
            {copied ? <Check /> : <LinkIcon />}
          </Button>
          <span aria-live="polite" className="sr-only">
            {copied && t("watchLinkCopied")}
          </span>
          <Button
            variant="ghost"
            size="icon"
            className="text-destructive"
            disabled={live}
            onClick={() => onDelete(stream)}
            aria-label={t("deleteNamed", { name })}
            title={live ? t("cannotDeleteLive") : t("deleteConfirm")}
          >
            <Trash2 />
          </Button>
        </div>
      </td>
    </tr>
  );
}

export function StreamList({ streams, onDelete }) {
  const { t } = useI18n();
  const heading = "pb-2.5 pe-4 text-start font-semibold text-primary";

  return (
    // Fixed widths, so columns stay put whatever the names and statuses are
    <table className="w-full table-fixed border-b">
      <thead>
        <tr>
          <th className={heading}>{t("columnName")}</th>
          <th className={`${heading} hidden w-32 md:table-cell`}>
            {t("columnStatus")}
          </th>
          <th className={`${heading} hidden w-60 lg:table-cell`}>
            {t("columnCreated")}
          </th>
          <th className={`${heading} hidden w-60 xl:table-cell`}>
            {t("columnUpdated")}
          </th>
          <th className="w-[min(6rem,30vw)]">
            <span className="sr-only">{t("columnActions")}</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {streams.map((stream) => (
          <StreamRow key={stream.id} stream={stream} onDelete={onDelete} />
        ))}
      </tbody>
    </table>
  );
}
