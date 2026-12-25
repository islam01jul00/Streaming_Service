import { useState, useEffect, useCallback } from "react";
import { Radio, Activity, Clock, RefreshCw, Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { StreamsTable } from "@/components/streams/StreamsTable";
import { CreateStreamDialog } from "@/components/streams/CreateStreamDialog";
import { useAuth } from "@/components/auth-provider";
import { getStreams, deleteStream } from "@/lib/api";
import { subscribeToStreamEvents } from "@/lib/socket";
import { toast } from "sonner";

export function Dashboard() {
  const { user } = useAuth();
  const [streams, setStreams] = useState([]);
  const [pagination, setPagination] = useState({
    current_page: 1,
    total_pages: 1,
    total_items: 0,
  });
  const [dashboardStats, setDashboardStats] = useState({
    total_streams: 0,
    live_streams: 0,
    idle_streams: 0,
  });
  const [loading, setLoading] = useState(true);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [streamToDelete, setStreamToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [page, setPage] = useState(1);

  const fetchStreams = useCallback(async (pageNumber) => {
    try {
      const data = await getStreams(pageNumber);
      setStreams(data.streams);
      setPagination(data.pagination);
      setDashboardStats(data.dashboard);
    } catch (error) {
      // An expired session is handled by the auth provider
      if (error.status !== 401) {
        toast.error("Failed to fetch streams");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStreams(page);
  }, [fetchStreams, page]);

  useEffect(() => {
    const unsubscribe = subscribeToStreamEvents(
      // On stream created
      (newStream) => {
        // Events are sent to everyone and never carry the stream key
        if (newStream.userId !== user?.id) return;

        fetchStreams(page);
      },
      // On status changed
      (updatedStream) => {
        if (updatedStream.userId !== user?.id) return;

        setStreams((prev) =>
          prev.map((s) =>
            s.id === updatedStream.id ? { ...s, ...updatedStream } : s,
          ),
        );

        // Update counts based on status change
        // This is a simple heuristic, but ideally the dashboard object would be pushed via socket too.
        // For now, let's just trigger a re-fetch of stats or update locally if we know the transition.
        if (updatedStream.status === "live") {
          setDashboardStats((prev) => ({
            ...prev,
            live_streams: prev.live_streams + 1,
            idle_streams: Math.max(0, prev.idle_streams - 1),
          }));
        } else if (updatedStream.status === "idle") {
          setDashboardStats((prev) => ({
            ...prev,
            live_streams: Math.max(0, prev.live_streams - 1),
            idle_streams: prev.idle_streams + 1,
          }));
        }

        toast.info(
          `${updatedStream.name || "Untitled Stream"} is now ${updatedStream.status.toUpperCase()}`,
        );
      },
    );

    return () => unsubscribe();
  }, [fetchStreams, page, user?.id]);

  const handleDeleteClick = (stream) => {
    setStreamToDelete(stream);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!streamToDelete) return;

    setDeleting(true);
    try {
      await deleteStream(streamToDelete.id);
      setStreams((prev) => prev.filter((s) => s.id !== streamToDelete.id));
      toast.success("Stream deleted successfully");
      setDeleteDialogOpen(false);
    } catch (error) {
      toast.error(error.message || "Failed to delete stream");
    } finally {
      setDeleting(false);
      setStreamToDelete(null);
    }
  };

  const stats = {
    total: dashboardStats.total_streams,
    live: dashboardStats.live_streams,
    idle: dashboardStats.idle_streams,
  };

  return (
    <div className="container mx-auto py-6 px-4 sm:py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        </div>
        <div className="flex items-center gap-3">
          <CreateStreamDialog />
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 mb-8">
        <Card className="border-blue-500/20 bg-gradient-to-br from-blue-500/10 to-purple-500/10 transition-all duration-300 hover:scale-[1.02] hover:shadow-lg hover:shadow-blue-500/5 cursor-default">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Streams
            </CardTitle>
            <div className="h-8 w-8 rounded-full bg-blue-500/20 flex items-center justify-center">
              <Radio className="h-4 w-4 text-blue-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-500">
              {stats.total}
            </div>
          </CardContent>
        </Card>

        <Card className="border-green-500/20 bg-gradient-to-br from-green-500/10 to-emerald-500/10 transition-all duration-300 hover:scale-[1.02] hover:shadow-lg hover:shadow-green-500/5 cursor-default">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Live Streams
            </CardTitle>
            <div className="h-8 w-8 rounded-full bg-green-500/20 flex items-center justify-center">
              <Activity className="h-4 w-4 text-green-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-500">
              {stats.live}
            </div>
          </CardContent>
        </Card>

        <Card className="border-amber-500/20 bg-gradient-to-br from-orange-500/10 to-amber-500/10 transition-all duration-300 hover:scale-[1.02] hover:shadow-lg hover:shadow-amber-500/5 cursor-default">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              IDLE Streams
            </CardTitle>
            <div className="h-8 w-8 rounded-full bg-amber-500/20 flex items-center justify-center">
              <Clock className="h-4 w-4 text-amber-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-amber-500">
              {stats.idle}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Streams</h2>
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <>
            <StreamsTable streams={streams} onDelete={handleDeleteClick} />

            {/* Pagination Controls */}
            <div className="flex items-center justify-between border-t border-border pt-4">
              <div className="text-sm text-muted-foreground">
                Showing page {pagination.current_page} of{" "}
                {pagination.total_pages} ({pagination.total_items} streams)
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setPage((p) => Math.min(pagination.total_pages, p + 1))
                  }
                  disabled={
                    page === pagination.total_pages ||
                    pagination.total_pages === 0
                  }
                >
                  Next
                </Button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Trash2 className="h-5 w-5 text-destructive" />
              Delete Stream
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this stream? This action cannot be
              undone.
            </DialogDescription>
          </DialogHeader>
          {streamToDelete && (
            <div className="py-4">
              <code className="rounded bg-muted px-2 py-1 text-sm font-mono">
                {streamToDelete.key}
              </code>
            </div>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
              disabled={deleting}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteConfirm}
              disabled={deleting}
            >
              {deleting ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
