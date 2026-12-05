import { NextResponse, connection } from "next/server";
import { readLocalSponsorLogo } from "@/lib/sponsors-store";

export async function GET(
  _request: Request,
  context: { params: Promise<{ filename: string }> }
) {
  await connection();
  const { filename } = await context.params;
  const asset = await readLocalSponsorLogo(filename);

  if (!asset) {
    return NextResponse.json({ error: "Logo not found." }, { status: 404 });
  }

  return new NextResponse(new Uint8Array(asset.buffer), {
    status: 200,
    headers: {
      "Content-Type": asset.contentType,
      "Content-Length": String(asset.buffer.length),
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
