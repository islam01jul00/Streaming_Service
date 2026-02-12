import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/components/auth-provider";
import {
  Plus,
  Radio,
  Copy,
  Check,
  KeyRound,
  Server,
  Shield,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createStream, getRtmpUrl } from "@/lib/api";
import { toast } from "sonner";

export function CreateStreamDialog({ onStreamCreated }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [newStream, setNewStream] = useState(null);
  const [copied, setCopied] = useState({ key: false, rtmp: false });
  const [name, setName] = useState("");

  const handleCreate = async () => {
    setLoading(true);
    try {
      const stream = await createStream(name.trim() || undefined);
      setNewStream(stream);
      toast.success("Stream created successfully");
      if (onStreamCreated) {
        onStreamCreated(stream);
      }
    } catch (error) {
      toast.error("Failed to create stream");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text, field) => {
    navigator.clipboard.writeText(text);
    setCopied({ ...copied, [field]: true });
    setTimeout(() => setCopied({ ...copied, [field]: false }), 2000);
  };

  const handleClose = () => {
    setOpen(false);
    setNewStream(null);
    setCopied({ key: false, rtmp: false });
    setName("");
  };

  const { user } = useAuth();

  if (!user) {
    return (
      <Button className="gap-2" asChild>
        <Link to="/login">
          <Plus className="h-4 w-4" />
          Sign In to Create Stream
        </Link>
      </Button>
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Create Stream
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Radio className="h-5 w-5" />
            {newStream ? "Stream Created!" : "Create New Stream"}
          </DialogTitle>
          <DialogDescription>
            {newStream
              ? "Your stream is ready. Copy the credentials below to start broadcasting."
              : "Create a new live stream and get your streaming credentials."}
          </DialogDescription>
        </DialogHeader>

        {!newStream ? (
          <div className="flex flex-col gap-4 py-4">
            <div className="flex flex-col gap-4">
              <Label htmlFor="stream-name">Stream Name</Label>
              <Input
                id="stream-name"
                placeholder="Enter a name for your stream (optional)"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <p className="text-sm text-muted-foreground">
              Give your stream a recognizable name, or leave empty to use the
              default. You can use these credentials with OBS or any
              RTMP-compatible software.
            </p>
            <Button
              onClick={handleCreate}
              disabled={loading}
              className="w-full"
            >
              {loading ? "Creating..." : "Generate Stream Credentials"}
            </Button>
          </div>
        ) : (
          <div className="flex flex-col gap-4 py-4">
            <div className="grid gap-6 min-w-0">
              {/* Stream Key */}
              <div className="group space-y-3 min-w-0">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-md bg-primary/5 text-primary shrink-0">
                    <KeyRound className="h-4 w-4" />
                  </div>
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground/80">
                    Stream Key
                  </label>
                </div>
                <div className="flex items-center rounded-xl bg-muted/30 border border-border/50 overflow-hidden transition-all focus-within:border-primary/30 focus-within:bg-muted/50 group/field min-w-0">
                  <code className="flex-1 min-w-0 px-4 py-3 text-xs sm:text-sm font-mono truncate select-all">
                    {newStream.key}
                  </code>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-11 w-11 shrink-0 rounded-none border-l border-border/50 hover:bg-primary/5 hover:text-primary transition-all"
                    onClick={() => handleCopy(newStream.key, "key")}
                  >
                    {copied.key ? (
                      <Check className="h-4 w-4 text-green-500" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>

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
                    {getRtmpUrl(newStream.key)}
                  </code>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-11 w-11 shrink-0 rounded-none border-l border-border/50 hover:bg-primary/5 hover:text-primary transition-all"
                    onClick={() =>
                      handleCopy(getRtmpUrl(newStream.key), "rtmp")
                    }
                  >
                    {copied.rtmp ? (
                      <Check className="h-4 w-4 text-green-500" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
                <p className="text-[11px] font-medium text-muted-foreground ml-0 sm:ml-8 italic">
                  Configure this as the server URL in your broadcasting software
                </p>
              </div>
            </div>

            <Button onClick={handleClose} className="w-full mt-2" size="lg">
              Done
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
