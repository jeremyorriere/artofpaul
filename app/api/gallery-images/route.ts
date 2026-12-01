import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { parseJson, requireAdmin } from "@/lib/admin-auth";
import { handleApiError } from "@/lib/errors";
import { ArtworkRepository } from "@/repositories/artwork.repository";
import { artworkInputSchema } from "@/schemas/admin";

const artworkRepository = new ArtworkRepository();

export async function GET() {
  try {
    return NextResponse.json(await artworkRepository.listArtworks());
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const data = await parseJson(request, artworkInputSchema);
    const created = await artworkRepository.createArtwork(data);

    revalidatePath("/galerie");
    revalidatePath("/");

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
