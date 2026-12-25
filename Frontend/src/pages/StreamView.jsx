import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Trash2, RefreshCw, ExternalLink, Lock } from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { StreamPlayer } from "@/components/streams/StreamPlayer";
import { StreamCard } from "@/components/streams/StreamCard";
import { getStreamById, deleteStream, API_BASE_URL } from "@/lib/api";
import { watchStream } from "@/lib/socket";
import { toast } from "sonner";

export function StreamView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [stream, setStream] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fetchStream = useCallback(async () => {
    try {
      setStream(await getStreamById(id, { asUser: true }));
      setError(null);
    } catch (err) {
      setError(err.message);
      // An expired session is handled by the auth provider
      if (err.status !== 401) {
        toast.error(err.message);
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchStream();

    return watchStream(id, {
      // Events only carry what changed
      onStatusChanged: (updatedStream) => {
        setStream((prev) => prev && { ...prev, ...updatedStream });
        toast.info(`Stream is now ${updatedStream.status.toUpperCase()}`);
      },
      // Changes made while disconnected were missed
      onReconnect: () =>
        getStreamById(id, { asUser: true })
          .then(setStream)
          .catch(() => {}),
    });
  }, [id, fetchStream]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteStream(id);
      toast.success("Stream deleted successfully");
      navigate("/");
    } catch (err) {
      toast.error(err.message || "Failed to delete stream");
    } finally {
      setDeleting(false);
      setDeleteDialogOpen(false);
    }
  };

  const isOwner = user && stream && user.id === stream.userId;

  if (loading) {
    return (
      <div className="container mx-auto py-8 px-4 flex items-center justify-center min-h-[50vh]">
        <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error || !stream) {
    return (
      <div className="container mx-auto py-8 px-4">
        <div className="flex flex-col items-center justify-center min-h-[50vh] text-center">
          <h2 className="text-2xl font-bold mb-2">Stream Not Found</h2>
          <p className="text-muted-foreground mb-4">
            {error || "The requested stream does not exist."}
          </p>
          <Button onClick={() => navigate("/")}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  // Enforce ownership
  if (user && stream && user.id !== stream.userId) {
    return (
      <div className="container mx-auto py-8 px-4 flex flex-col items-center justify-center min-h-[70vh] relative">
        {/* Background gradient effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-destructive/5 rounded-full blur-3xl opacity-50" />
        </div>

        <div className="flex flex-col items-center justify-center text-center space-y-6 max-w-lg mx-auto p-12 rounded-[2rem] bg-card/50 border border-destructive/10 backdrop-blur-2xl shadow-2xl relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-destructive/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

          <div className="relative p-6 rounded-3xl bg-gradient-to-br from-destructive/10 to-destructive/5 text-destructive shadow-[0_0_30px_rgba(239,68,68,0.15)] ring-1 ring-destructive/20 mb-2">
            <Lock className="h-10 w-10" strokeWidth={2.5} />
          </div>

          <div className="space-y-3 relative">
            <h2 className="text-3xl font-bold tracking-tight text-foreground bg-gradient-to-br from-foreground to-foreground/70 bg-clip-text">
              Access Restricted
            </h2>
            <p className="text-muted-foreground text-lg leading-relaxed max-w-xs mx-auto">
              You don&apos;t have permission to manage this stream.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 px-4 sm:py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate("/")}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              {stream.name || "Untitled Stream"}
            </h1>
            <p className="text-muted-foreground font-mono text-sm">
              {stream.key}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {stream.status === "live" && (
            <Button
              variant="outline"
              onClick={() =>
                window.open(
                  `${API_BASE_URL}/player/${stream.playbackKey}`,
                  "_blank",
                )
              }
            >
              <ExternalLink className="h-4 w-4 mr-2" />
              Open Player
            </Button>
          )}
          <Button
            variant="destructive"
            onClick={() => setDeleteDialogOpen(true)}
            disabled={stream.status === "live"}
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Delete
          </Button>
        </div>
      </div>

      {/* Content Grid */}
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Video Player */}
        <div className="lg:col-span-12 xl:col-span-8 space-y-4">
          <StreamPlayer stream={stream} />
        </div>

        {/* Stream Info */}
        <div className="lg:col-span-12 xl:col-span-4 space-y-4">
          <StreamCard stream={stream} />
        </div>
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
              onClick={handleDelete}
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
