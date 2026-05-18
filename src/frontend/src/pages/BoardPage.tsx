import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useBackend } from "@/hooks/useBackend";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import type { Picture } from "@/types";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Camera, ImageOff, LogIn, Trash2, Upload } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";

function formatRelativeTime(ts: bigint): string {
  const ms = Number(ts) / 1_000_000;
  const diff = Date.now() - ms;
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function PictureCard({
  picture,
  index,
  isOwner,
}: { picture: Picture; index: number; isOwner: boolean }) {
  const queryClient = useQueryClient();
  const { actor } = useBackend();

  const deleteMutation = useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Not connected");
      await actor.deletePicture(picture.id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pictures"] });
      toast.success("Picture removed");
    },
    onError: () => {
      toast.error("Failed to delete picture");
    },
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className="group relative bg-card rounded-lg overflow-hidden border border-border hover:border-primary/40 transition-smooth"
      data-ocid={`pictures.item.${index + 1}`}
    >
      <Link to="/picture/$id" params={{ id: picture.id.toString() }}>
        <div className="aspect-square overflow-hidden bg-muted">
          <img
            src={picture.objectId.getDirectURL()}
            alt={picture.filename}
            className="w-full h-full object-cover transition-smooth group-hover:scale-105"
            loading="lazy"
          />
        </div>
        <div className="p-3">
          <p className="text-sm font-medium text-foreground truncate">
            {picture.filename.replace(/\.[^/.]+$/, "")}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {formatRelativeTime(picture.uploadedAt)}
          </p>
        </div>
      </Link>
      {isOwner && (
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            deleteMutation.mutate();
          }}
          disabled={deleteMutation.isPending}
          className="absolute top-2 right-2 w-7 h-7 rounded-md bg-background/80 border border-border flex items-center justify-center opacity-0 group-hover:opacity-100 transition-smooth hover:bg-destructive/20 hover:border-destructive/40 hover:text-destructive"
          aria-label="Delete picture"
          data-ocid={`pictures.delete_button.${index + 1}`}
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      )}
    </motion.div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
      {Array.from({ length: 10 }).map((_, i) => (
        <div
          // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton positions never reorder
          key={i}
          className="bg-card rounded-lg overflow-hidden border border-border"
        >
          <Skeleton className="aspect-square w-full" />
          <div className="p-3 space-y-1.5">
            <Skeleton className="h-3.5 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}

function LoginSplash() {
  const { login, isLoggingIn, loginStatus } = useInternetIdentity();
  const isInitializing = loginStatus === "initializing";

  return (
    <div
      className="flex-1 flex flex-col items-center justify-center py-32 px-4"
      data-ocid="splash.section"
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center max-w-md"
      >
        <div className="w-20 h-20 rounded-2xl bg-primary/15 border border-primary/30 flex items-center justify-center mx-auto mb-6">
          <Camera className="w-10 h-10 text-primary" />
        </div>
        <h1 className="font-display text-4xl font-bold text-foreground mb-3">
          PicBoard
        </h1>
        <p className="text-muted-foreground text-lg mb-8 leading-relaxed">
          Your personal picture board. Upload, browse, and organise your photos
          — all stored on-chain.
        </p>
        <Button
          onClick={login}
          disabled={isLoggingIn || isInitializing}
          size="lg"
          className="bg-primary text-primary-foreground hover:bg-primary/90 font-semibold px-8"
          data-ocid="splash.login_button"
        >
          <LogIn className="w-4 h-4 mr-2" />
          {isLoggingIn
            ? "Opening Internet Identity..."
            : isInitializing
              ? "Loading..."
              : "Sign in with Internet Identity"}
        </Button>
      </motion.div>
    </div>
  );
}

export default function BoardPage() {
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

  if (!isAuthenticated) return <LoginSplash />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8" data-ocid="board.page">
      {/* Page header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="font-display text-2xl font-semibold text-foreground">
            Your Board
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            {pictures
              ? `${pictures.length} picture${pictures.length !== 1 ? "s" : ""}`
              : ""}
          </p>
        </div>
        <Button
          asChild
          className="bg-primary text-primary-foreground hover:bg-primary/90"
          data-ocid="board.upload_button"
        >
          <Link to="/upload">
            <Upload className="w-4 h-4 mr-2" />
            Upload Photo
          </Link>
        </Button>
      </div>

      {/* Gallery grid */}
      {isLoading ? (
        <LoadingSkeleton />
      ) : pictures && pictures.length > 0 ? (
        <div
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4"
          data-ocid="board.pictures_list"
        >
          {pictures.map((pic, i) => (
            <PictureCard
              key={pic.id.toString()}
              picture={pic}
              index={i}
              isOwner={
                principal
                  ? pic.uploader.toString() === principal.toString()
                  : false
              }
            />
          ))}
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-24 text-center"
          data-ocid="board.empty_state"
        >
          <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
            <ImageOff className="w-7 h-7 text-muted-foreground" />
          </div>
          <h3 className="font-display text-xl font-semibold text-foreground mb-2">
            No pictures yet
          </h3>
          <p className="text-muted-foreground mb-6 max-w-xs">
            Start building your board by uploading your first photo.
          </p>
          <Button
            asChild
            className="bg-primary text-primary-foreground hover:bg-primary/90"
            data-ocid="board.empty_upload_button"
          >
            <Link to="/upload">
              <Upload className="w-4 h-4 mr-2" />
              Upload your first photo
            </Link>
          </Button>
        </motion.div>
      )}
    </div>
  );
}
