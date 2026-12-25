import { useNavigate } from "react-router-dom";
import { Eye, Trash2, Copy, Radio, Share2 } from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { toast } from "sonner";

import { cn, formatDate } from "@/lib/utils";

function StatusBadge({ status }) {
  return (
    <Badge
      variant="secondary"
      className={cn(
        "px-2 py-0.5 text-xs font-medium tracking-wide transition-colors",
        status === "live"
          ? "bg-green-500/15 text-green-500 hover:bg-green-500/25 border-green-500/20"
          : "bg-amber-500/15 text-amber-500 hover:bg-amber-500/25 border-amber-500/20",
      )}
    >
      {status.toUpperCase()}
    </Badge>
  );
}

export function StreamsTable({ streams, onDelete }) {
  const navigate = useNavigate();
  const { user } = useAuth();

  const copyToClipboard = (text, label) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard`);
  };

  if (streams.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <Radio className="h-12 w-12 text-muted-foreground mb-4" />
        <h3 className="text-lg font-semibold">No streams yet</h3>
        <p className="text-muted-foreground">
          Create your first stream to get started
        </p>
      </div>
    );
  }

  return (
    <TooltipProvider>
      <Card className="border-border/40 bg-card/50 backdrop-blur-sm overflow-hidden">
        <CardContent className="p-0">
          <div>
            {/* Fixed widths, so a long name wraps instead of pushing the
                actions off the edge */}
            <Table className="table-fixed">
              <TableHeader>
                <TableRow className="hover:bg-transparent border-border/40">
                  <TableHead className="pl-4 sm:pl-6 h-10 text-xs uppercase tracking-wider font-medium text-muted-foreground">
                    Name
                  </TableHead>
                  <TableHead className="hidden md:table-cell w-24 h-10 text-xs uppercase tracking-wider font-medium text-muted-foreground">
                    Status
                  </TableHead>
                  <TableHead className="hidden md:table-cell w-48 h-10 text-xs uppercase tracking-wider font-medium text-muted-foreground">
                    Created
                  </TableHead>
                  <TableHead className="hidden lg:table-cell w-48 h-10 text-xs uppercase tracking-wider font-medium text-muted-foreground">
                    Last Pulse
                  </TableHead>
                  <TableHead className="w-36 pr-4 sm:pr-6 h-10 text-xs uppercase tracking-wider font-medium text-muted-foreground text-right">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {streams.map((stream) => (
                  <TableRow
                    key={stream.id}
                    className="cursor-pointer hover:bg-muted/40 transition-colors border-border/40 group"
                    onClick={() => navigate(`/stream/${stream.id}`)}
                  >
                    <TableCell className="pl-4 sm:pl-6 whitespace-normal">
                      <span
                        className="font-medium line-clamp-2 break-words"
                        title={stream.name}
                      >
                        {stream.name || "Untitled Stream"}
                      </span>
                      {/* These have their own columns on wider screens */}
                      <div className="md:hidden mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                        <StatusBadge status={stream.status} />
                        {formatDate(stream.createdAt)}
                      </div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <StatusBadge status={stream.status} />
                    </TableCell>
                    <TableCell className="hidden md:table-cell text-muted-foreground text-sm">
                      {formatDate(stream.createdAt)}
                    </TableCell>
                    <TableCell className="hidden lg:table-cell text-muted-foreground text-sm">
                      {formatDate(stream.updatedAt)}
                    </TableCell>
                    <TableCell className="text-right pr-4 sm:pr-6 py-3">
                      <div className="flex items-center justify-end gap-2 opacity-70 group-hover:opacity-100 transition-opacity">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              aria-label="View stream"
                              onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/stream/${stream.id}`);
                              }}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>View stream</TooltipContent>
                        </Tooltip>
                        {user && stream.userId === user.id && (
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-destructive hover:text-destructive"
                                aria-label="Delete stream"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onDelete(stream);
                                }}
                                disabled={stream.status === "live"}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                              {stream.status === "live"
                                ? "Cannot delete live stream"
                                : "Delete stream"}
                            </TooltipContent>
                          </Tooltip>
                        )}
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-blue-500 hover:text-blue-600"
                              aria-label="Copy share link"
                              onClick={(e) => {
                                e.stopPropagation();
                                copyToClipboard(
                                  `${window.location.origin}/share/${stream.id}`,
                                  "Stream URL",
                                );
                              }}
                            >
                              <Share2 className="h-4 w-4" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>Share Stream</TooltipContent>
                        </Tooltip>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </TooltipProvider>
  );
}
