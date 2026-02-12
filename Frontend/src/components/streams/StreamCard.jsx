import {
  Copy,
  Radio,
  Link as LinkIcon,
  KeyRound,
  Server,
  PlayCircle,
  Rocket,
  Activity,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { getRtmpUrl, getPlaybackUrl } from "@/lib/api";
import { formatDate } from "@/lib/utils";

export function StreamCard({ stream }) {
  const copyToClipboard = (text, label) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard`);
  };

  const rtmpUrl = getRtmpUrl(stream.key);
  const playbackUrl = getPlaybackUrl(stream.playbackKey);

  return (
    <Card className="overflow-hidden border-2 border-primary/5 bg-gradient-to-b from-card to-card/50">
      <CardHeader className="pb-4 px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 border border-primary/20 shadow-inner">
              <Radio className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
            </div>
            <div className="min-w-0">
              <CardTitle className="text-lg sm:text-xl font-bold tracking-tight truncate">
                {stream.name || "Untitled Stream"}
              </CardTitle>
              <CardDescription className="text-xs sm:text-sm font-medium truncate">
                Broadcast frequencies and keys
              </CardDescription>
            </div>
          </div>
          <Badge
            variant="secondary"
            className={`
              self-start sm:self-center px-3 py-1 text-[10px] font-bold tracking-widest transition-all duration-300 rounded-full border
              ${
                stream.status === "live"
                  ? "bg-green-500/10 text-green-500 hover:bg-green-500/20 border-green-500/20 shadow-[0_0_10px_rgba(34,197,94,0.1)]"
                  : "bg-amber-500/10 text-amber-500 hover:bg-amber-500/20 border-amber-500/20 shadow-[0_0_10px_rgba(245,158,11,0.1)]"
              }
            `}
          >
            {stream.status.toUpperCase()}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="p-4 sm:p-6 pt-2 space-y-6">
        <div className="grid gap-6 min-w-0">
          {/* Stream Key */}
          <div className="group space-y-3 min-w-0">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-md bg-primary/5 text-primary shrink-0">
                <KeyRound className="h-4 w-4" />
              </div>
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground/80">
                STREAM KEY
              </label>
            </div>
            <div className="flex items-center rounded-xl bg-muted/30 border border-border/50 overflow-hidden transition-all focus-within:border-primary/30 focus-within:bg-muted/50 group/field min-w-0">
              <code className="flex-1 min-w-0 px-4 py-3 text-xs sm:text-sm font-mono truncate select-all">
                {stream.key}
              </code>
              <Button
                variant="ghost"
                size="icon"
                className="h-11 w-11 shrink-0 rounded-none border-l border-border/50 hover:bg-primary/5 hover:text-primary transition-all"
                onClick={() => copyToClipboard(stream.key, "Stream key")}
              >
                <Copy className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <Separator className="opacity-50" />

          {/* RTMP URL */}
          <div className="group space-y-3 min-w-0">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-md bg-blue-500/5 text-blue-500 shrink-0">
                <Server className="h-4 w-4" />
              </div>
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground/80">
                RTMP URL
              </label>
            </div>
            <div className="flex items-center rounded-xl bg-muted/30 border border-border/50 overflow-hidden transition-all focus-within:border-primary/30 focus-within:bg-muted/50 group/field min-w-0">
              <code className="flex-1 min-w-0 px-4 py-3 text-xs sm:text-sm font-mono truncate select-all">
                {rtmpUrl}
              </code>
              <Button
                variant="ghost"
                size="icon"
                className="h-11 w-11 shrink-0 rounded-none border-l border-border/50 hover:bg-primary/5 hover:text-primary transition-all"
                onClick={() => copyToClipboard(rtmpUrl, "RTMP URL")}
              >
                <Copy className="h-4 w-4" />
              </Button>
            </div>
            <p className="text-[11px] font-medium text-muted-foreground ml-0 sm:ml-8 italic">
              Configure this as the server URL in your broadcasting software
            </p>
          </div>

          <Separator className="opacity-50" />

          {/* Playback URL */}
          <div className="group space-y-3 min-w-0">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-md bg-purple-500/5 text-purple-500 shrink-0">
                <PlayCircle className="h-4 w-4" />
              </div>
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground/80">
                PLAYBACK URL
              </label>
            </div>
            <div className="flex items-center rounded-xl bg-muted/30 border border-border/50 overflow-hidden transition-all focus-within:border-primary/30 focus-within:bg-muted/50 group/field min-w-0">
              <code className="flex-1 min-w-0 px-4 py-3 text-xs sm:text-sm font-mono truncate select-all">
                {playbackUrl}
              </code>
              <Button
                variant="ghost"
                size="icon"
                className="h-11 w-11 shrink-0 rounded-none border-l border-border/50 hover:bg-primary/5 hover:text-primary transition-all"
                onClick={() => copyToClipboard(playbackUrl, "Playback URL")}
              >
                <Copy className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl border border-primary/5 bg-primary/5 p-4 backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-background/50 text-muted-foreground">
              <Rocket className="h-4 w-4" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">
                Created
              </span>
              <p className="text-xs font-bold">
                {formatDate(stream.createdAt)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 border-t sm:border-t-0 md:border-l border-primary/10 pt-4 sm:pt-0 md:pl-4">
            <div className="p-2 rounded-lg bg-background/50 text-muted-foreground">
              <Activity className="h-4 w-4" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">
                Last Pulse
              </span>
              <p className="text-xs font-bold">
                {formatDate(stream.updatedAt)}
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
