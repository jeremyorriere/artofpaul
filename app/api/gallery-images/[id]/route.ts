import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { parseJson, requireAdmin } from "@/lib/admin-auth";
import { handleApiError } from "@/lib/errors";
import { ArtworkRepository } from "@/repositories/artwork.repository";
import { artworkInputSchema } from "@/schemas/admin";

const artworkRepository = new ArtworkRepository();

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const data = await parseJson(request, artworkInputSchema);
    const updated = await artworkRepository.updateArtwork(id, data);

    revalidatePath("/galerie");
    revalidatePath("/");

    return NextResponse.json(updated);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;
    await artworkRepository.deleteArtwork(id);

    revalidatePath("/galerie");
    revalidatePath("/");

    return NextResponse.json({ id, deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
