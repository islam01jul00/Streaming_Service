import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { DeleteStreamDialog } from "@/components/streams/DeleteStreamDialog";
import { NewStreamDialog } from "@/components/streams/NewStreamDialog";
import { OnAirBand } from "@/components/streams/OnAirBand";
import { StreamList } from "@/components/streams/StreamList";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { useI18n } from "@/hooks/use-i18n";
import { usePageTitle } from "@/hooks/use-page-title";
import { getStreams } from "@/lib/api";
import { subscribeToStreamEvents } from "@/lib/socket";

function DashboardSkeleton() {
  const { t } = useI18n();

  return (
    <div role="status" aria-label={t("loading")} className="animate-pulse">
      <div className="h-[25rem] border-b border-primary bg-tint" />
      <div className="mx-auto grid max-w-7xl gap-3 px-4 py-10 sm:px-8">
        <div className="mb-3 h-10 w-40 rounded-lg bg-tint" />
        {[0, 1, 2].map((row) => (
          <div key={row} className="h-20 rounded-lg bg-tint" />
        ))}
      </div>
    </div>
  );
}

export function Dashboard() {
  const { t, streamName } = useI18n();
  const { user } = useAuth();
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [deleteOpen, setDeleteOpen] = useState(false);

  usePageTitle(t("streamsTitle"));

  const load = useCallback(
    () =>
      getStreams(page).then(
        (loaded) => {
          setFailed(false);
          // Deleting the last stream on the last page leaves it empty
          if (page > 1 && page > loaded.pagination.total_pages) {
            setPage(Math.max(1, loaded.pagination.total_pages));
          } else {
            setData(loaded);
          }
        },
        // An expired session is handled by the auth provider
        (error) => error.status !== 401 && setFailed(true),
      ),
    [page],
  );

  useEffect(() => {
    load();

    const merge = (changes) => {
      const update = (stream) =>
        stream?.id === changes.id ? { ...stream, ...changes } : stream;
      setData(
        (current) =>
          current && {
            ...current,
            streams: current.streams.map(update),
            live_stream: update(current.live_stream),
          },
      );
    };

    return subscribeToStreamEvents({
      onCreated: load,
      onRenamed: merge,
      onViewers: merge,
      // Going live also moves a stream to the top and changes the totals
      onStatusChanged: (stream) => {
        load();
        toast(
          t(stream.status === "live" ? "toastLive" : "toastIdle", {
            name: streamName(stream),
          }),
        );
      },
      // Changes made while disconnected were missed
      onReconnect: load,
    });
  }, [load, t, streamName]);

  if (!data) {
    if (!failed) return <DashboardSkeleton />;
    return (
      <div className="mx-auto grid max-w-7xl justify-items-start gap-4 px-4 py-16 sm:px-8">
        <h1 className="display text-4xl text-primary">{t("streamsFailed")}</h1>
        <Button onClick={load}>{t("tryAgain")}</Button>
      </div>
    );
  }

  const { streams, live_stream: liveStream, pagination, dashboard } = data;
  const hasStreams = pagination.total_items > 0;

  return (
    <>
      <OnAirBand
        stream={liveStream}
        hasStreams={hasStreams}
        seed={streams[0]?.id ?? user.id}
      />

      {hasStreams && (
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-wrap items-baseline gap-x-4">
              <h2 className="display text-4xl">{t("streamsTitle")}</h2>
              <p className="text-muted-foreground">
                {t("streamCount", { count: dashboard.total_streams })}
                {dashboard.live_streams > 0 &&
                  ` · ${t("liveCount", { count: dashboard.live_streams })}`}
              </p>
            </div>
            {liveStream && <NewStreamDialog variant="outline" />}
          </div>

          <StreamList
            streams={streams}
            onDelete={(stream) => {
              setToDelete(stream);
              setDeleteOpen(true);
            }}
          />

          {pagination.total_pages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-4 pt-5">
              <p className="text-muted-foreground">
                {t("pageOf", {
                  page: pagination.current_page,
                  pages: pagination.total_pages,
                })}
              </p>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  onClick={() => setPage(page - 1)}
                  disabled={page === 1}
                >
                  {t("previous")}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setPage(page + 1)}
                  disabled={page >= pagination.total_pages}
                >
                  {t("next")}
                </Button>
              </div>
            </div>
          )}
        </section>
      )}

      <DeleteStreamDialog
        stream={toDelete}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onDeleted={load}
      />
    </>
  );
}
