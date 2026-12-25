import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { RefreshCw, Radio } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StreamPlayer } from "@/components/streams/StreamPlayer";
import { getStreamById } from "@/lib/api";
import { watchStream } from "@/lib/socket";
import { toast } from "sonner";

export function SharedStream() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [stream, setStream] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchStream = useCallback(async () => {
    try {
      setStream(await getStreamById(id));
      setError(null);
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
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
        getStreamById(id)
          .then(setStream)
          .catch(() => {}),
    });
  }, [id, fetchStream]);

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
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-foreground flex flex-col font-sans selection:bg-primary/30">
      {/* Ambient Background */}
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-black to-black pointer-events-none" />

      {/* Navbar-like header */}
      <header className="relative z-10 border-b border-white/5 bg-black/50 backdrop-blur-xl sticky top-0 supports-[backdrop-filter]:bg-black/20">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3 group cursor-default">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center ring-1 ring-white/10 group-hover:ring-primary/20 transition-all duration-300">
              <Radio className="h-4 w-4 text-primary group-hover:scale-110 transition-transform duration-300" />
            </div>
            <span className="font-bold tracking-tight text-white/90 hidden sm:block">
              StreamHub
            </span>
          </div>

          <div
            className={`flex items-center gap-2.5 px-4 py-1.5 rounded-full border backdrop-blur-md transition-all duration-500 ${
              stream.status === "live"
                ? "bg-red-500/10 border-red-500/20 text-red-500 shadow-[0_0_20px_rgba(239,68,68,0.15)]"
                : "bg-zinc-800/40 border-white/5 text-zinc-400"
            }`}
          >
            <span className="relative flex h-2 w-2">
              <span
                className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                  stream.status === "live" ? "bg-red-500" : "hidden"
                }`}
              ></span>
              <span
                className={`relative inline-flex rounded-full h-2 w-2 ${
                  stream.status === "live" ? "bg-red-500" : "bg-zinc-500"
                }`}
              ></span>
            </span>
            <span className="text-[10px] font-extrabold tracking-widest uppercase">
              {stream.status === "live" ? "LIVE" : "OFFLINE"}
            </span>
          </div>
        </div>
      </header>

      <main className="flex-1 relative z-10 container mx-auto px-4 py-8 sm:py-12 flex flex-col gap-8">
        <div className="w-full max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
          {/* Player Container */}
          <div className="rounded-2xl overflow-hidden shadow-2xl ring-1 ring-white/10 bg-zinc-900/50 aspect-video relative group">
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity z-10 duration-500" />
            <StreamPlayer stream={stream} />
          </div>

          {/* Stream Info */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-t border-white/5 pt-6">
            <div className="space-y-2">
              <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-white">
                {stream.name || "Untitled Stream"}
              </h1>
              <p className="text-zinc-500 text-sm font-medium">
                {stream.status === "live"
                  ? "Streaming right now"
                  : "Stream is currently offline"}{" "}
                • Started {new Date(stream.createdAt).toLocaleDateString()}
              </p>
            </div>

            <Button
              variant="outline"
              className="border-white/10 text-zinc-400 hover:text-white hover:bg-white/5 gap-2"
              onClick={() => {
                navigator.clipboard.writeText(window.location.href);
                toast.success("Link copied");
              }}
            >
              Share Stream
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
