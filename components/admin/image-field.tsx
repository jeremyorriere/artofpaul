"use client";

import { useRef } from "react";
import { ImagePlus, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { MediaImage } from "@/components/common/media-image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useUploadThing } from "@/lib/uploadthing";

interface ImageFieldProps {
  id: string;
  value: string;
  onChange: (url: string) => void;
  uploadEnabled: boolean;
}

export function ImageField({ id, value, onChange, uploadEnabled }: Readonly<ImageFieldProps>) {
  const inputRef = useRef<HTMLInputElement>(null);
  const { startUpload, isUploading } = useUploadThing("artworkUploader", {
    onClientUploadComplete: (files) => {
      const url = files?.[0]?.ufsUrl ?? files?.[0]?.url;
      if (url) {
        onChange(url);
        toast.success("Image envoyée.");
      }
    },
    onUploadError: (error) => {
      toast.error(error.message || "Échec de l’envoi.");
    },
  });

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-4">
        <div className="relative size-24 shrink-0 overflow-hidden rounded-2xl border-2 border-stone-900 bg-stone-100">
          {value ? (
            <MediaImage src={value} alt="Aperçu" className="object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center text-stone-400">
              <ImagePlus className="size-7" />
            </div>
          )}
        </div>
        {uploadEnabled ? (
          <div>
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void startUpload([file]);
                event.target.value = "";
              }}
            />
            <Button type="button" variant="secondary" disabled={isUploading} onClick={() => inputRef.current?.click()}>
              {isUploading ? <Loader2 className="mr-2 size-4 animate-spin" /> : <ImagePlus className="mr-2 size-4" />}
              {isUploading ? "Envoi…" : value ? "Changer l’image" : "Choisir une image"}
            </Button>
            <p className="mt-2 text-xs text-stone-500">JPG, PNG ou WebP · 8 Mo max</p>
          </div>
        ) : (
          <p className="text-xs leading-5 text-stone-500">
            L’envoi de fichiers n’est pas encore activé (clé UploadThing manquante). Collez pour l’instant le lien direct de l’image.
          </p>
        )}
      </div>
      <Input
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="…ou collez un lien d’image (https://…)"
      />
    </div>
  );
}
