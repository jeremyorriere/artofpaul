import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

const f = createUploadthing();

export const ourFileRouter = {
  artworkUploader: f({ image: { maxFileSize: "8MB", maxFileCount: 1 } })
    .middleware(async () => {
      const session = await getServerSession(authOptions);
      if (session?.user?.role !== "ADMIN") throw new UploadThingError("Accès réservé à l’administrateur.");
      return { uploadedBy: session.user.id };
    })
    .onUploadComplete(async ({ file, metadata }) => {
      return {
        url: file.ufsUrl ?? file.url,
        uploadedBy: metadata.uploadedBy,
      };
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
