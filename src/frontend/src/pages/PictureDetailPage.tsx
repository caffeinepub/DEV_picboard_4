import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useBackend } from "@/hooks/useBackend";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import type { Picture } from "@/types";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useParams } from "@tanstack/react-router";
import { ArrowLeft, Clock, Download, Trash2, User } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";

function formatDate(ts: bigint): string {
  const ms = Number(ts) / 1_000_000;
  return new Date(ms).toLocaleString();
}

function truncatePrincipal(p: string): string {
  if (p.length <= 20) return p;
  return `${p.slice(0, 9)}...${p.slice(-5)}`;
}

export default function PictureDetailPage() {
  const params = useParams({ from: "/picture/$id" });
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { isAuthenticated } = useInternetIdentity();
  const { actor, isFetching } = useBackend();
  const { principal } = useCurrentUser();

  const { data: pictures, isLoading } = useQuery<Picture[]>({
    queryKey: ["pictures"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listPictures();
    },
    enabled: !!actor && !isFetching && isAuthenticated,
  });

  const picture = pictures?.find((p) => p.id.toString() === params.id);

  const deleteMutation = useMutation({
    mutationFn: async () => {
      if (!actor || !picture) throw new Error("Not available");
      await actor.deletePicture(picture.id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pictures"] });
      toast.success("Picture deleted");
      navigate({ to: "/" });
    },
    onError: () => {
      toast.error("Failed to delete picture");
    },
  });

  const handleDownload = async () => {
    if (!picture) return;
    try {
      const bytes = await picture.objectId.getBytes();
      const blob = new Blob([bytes]);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = picture.filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      toast.error("Download failed");
    }
  };

  const isOwner =
    principal && picture
      ? picture.uploader.toString() === principal.toString()
      : false;

  return (
    <div
      className="max-w-4xl mx-auto px-4 sm:px-6 py-10"
      data-ocid="picture_detail.page"
    >
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-8"
        data-ocid="picture_detail.back_link"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to board
      </Link>

      {isLoading ? (
        <div className="space-y-4" data-ocid="picture_detail.loading_state">
          <Skeleton className="w-full h-96 rounded-xl" />
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-32" />
        </div>
      ) : !picture ? (
        <div
          className="text-center py-24"
          data-ocid="picture_detail.error_state"
        >
          <p className="text-muted-foreground mb-4">Picture not found.</p>
          <Button asChild variant="outline">
            <Link to="/">Back to Board</Link>
          </Button>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          {/* Image */}
          <div className="rounded-xl overflow-hidden border border-border bg-muted mb-6">
            <img
              src={picture.objectId.getDirectURL()}
              alt={picture.filename}
              className="w-full max-h-[70vh] object-contain"
            />
          </div>

          {/* Info + actions */}
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div className="space-y-2">
              <h1 className="font-display text-2xl font-semibold text-foreground">
                {picture.filename.replace(/\.[^/.]+$/, "")}
              </h1>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <User className="w-3.5 h-3.5" />
                <span className="font-mono text-xs">
                  {truncatePrincipal(picture.uploader.toString())}
                </span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock className="w-3.5 h-3.5" />
                <span>{formatDate(picture.uploadedAt)}</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={handleDownload}
                className="border-border hover:border-primary/40 hover:text-primary"
                data-ocid="picture_detail.download_button"
              >
                <Download className="w-4 h-4 mr-2" />
                Download
              </Button>
              {isOwner && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => deleteMutation.mutate()}
                  disabled={deleteMutation.isPending}
                  className="border-destructive/30 text-destructive hover:bg-destructive/10"
                  data-ocid="picture_detail.delete_button"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  {deleteMutation.isPending ? "Deleting..." : "Delete"}
                </Button>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
