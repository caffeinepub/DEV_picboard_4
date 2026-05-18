import { ExternalBlob } from "@/backend";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useBackend } from "@/hooks/useBackend";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, CheckCircle, UploadCloud, X } from "lucide-react";
import { motion } from "motion/react";
import { useRef, useState } from "react";
import { toast } from "sonner";

export default function UploadPage() {
  const { isAuthenticated } = useInternetIdentity();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { actor } = useBackend();

  const [dragOver, setDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      if (!actor) throw new Error("Not connected");
      const bytes = new Uint8Array(await file.arrayBuffer());
      const blob = ExternalBlob.fromBytes(bytes).withUploadProgress((pct) => {
        setUploadProgress(pct);
      });
      return actor.addPicture(blob, file.name);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pictures"] });
      toast.success("Photo uploaded!");
      navigate({ to: "/" });
    },
    onError: () => {
      toast.error("Upload failed. Please try again.");
      setUploadProgress(0);
    },
  });

  const handleFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }
    setSelectedFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setPreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const clearFile = () => {
    setSelectedFile(null);
    setPreview(null);
    setUploadProgress(0);
    if (inputRef.current) inputRef.current.value = "";
  };

  if (!isAuthenticated) {
    return (
      <div
        className="max-w-xl mx-auto px-4 py-24 text-center"
        data-ocid="upload.auth_required"
      >
        <p className="text-muted-foreground mb-4">
          Please sign in to upload photos.
        </p>
        <Button asChild variant="outline">
          <Link to="/">Back to Board</Link>
        </Button>
      </div>
    );
  }

  return (
    <div
      className="max-w-2xl mx-auto px-4 sm:px-6 py-10"
      data-ocid="upload.page"
    >
      {/* Back link */}
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-8"
        data-ocid="upload.back_link"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to board
      </Link>

      <h1 className="font-display text-2xl font-semibold text-foreground mb-8">
        Upload a Photo
      </h1>

      {/* Drop zone */}
      {!selectedFile ? (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className={`relative border-2 border-dashed rounded-xl p-12 flex flex-col items-center justify-center text-center cursor-pointer transition-smooth ${
            dragOver
              ? "border-primary bg-primary/8 scale-[1.01]"
              : "border-border hover:border-primary/50 hover:bg-muted/30"
          }`}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          data-ocid="upload.dropzone"
        >
          <div className="w-14 h-14 rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center mb-4">
            <UploadCloud className="w-6 h-6 text-primary" />
          </div>
          <p className="font-medium text-foreground mb-1">
            Drop your photo here
          </p>
          <p className="text-sm text-muted-foreground">
            or click to browse — JPG, PNG, WebP, GIF
          </p>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFile(f);
            }}
            data-ocid="upload.input"
          />
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-card rounded-xl border border-border overflow-hidden"
        >
          {/* Preview */}
          <div className="relative">
            <img
              src={preview ?? ""}
              alt="Preview"
              className="w-full max-h-80 object-contain bg-muted"
            />
            {!uploadMutation.isPending && (
              <button
                type="button"
                onClick={clearFile}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-background/80 border border-border flex items-center justify-center hover:bg-destructive/20 hover:border-destructive/40 hover:text-destructive transition-smooth"
                aria-label="Remove file"
                data-ocid="upload.clear_button"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="p-5">
            <p className="text-sm font-medium text-foreground truncate mb-1">
              {selectedFile.name}
            </p>
            <p className="text-xs text-muted-foreground mb-4">
              {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
            </p>

            {uploadMutation.isPending && (
              <div className="mb-4" data-ocid="upload.loading_state">
                <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
                  <span>Uploading...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <Progress value={uploadProgress} className="h-1.5" />
              </div>
            )}

            {uploadMutation.isSuccess && (
              <div
                className="flex items-center gap-2 text-sm text-primary mb-4"
                data-ocid="upload.success_state"
              >
                <CheckCircle className="w-4 h-4" />
                Upload complete!
              </div>
            )}

            <Button
              type="button"
              onClick={() => {
                if (selectedFile) uploadMutation.mutate(selectedFile);
              }}
              disabled={uploadMutation.isPending || !actor}
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
              data-ocid="upload.submit_button"
            >
              {uploadMutation.isPending ? "Uploading..." : "Upload Photo"}
            </Button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
