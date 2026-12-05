import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { validateLogoUpload } from "@/lib/sponsor-validation";
import { saveSponsorLogo } from "@/lib/sponsors-store";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`sponsor-upload:${ip}`, 15, 10 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `Too many uploads. Retry in ${rate.retryAfterSec}s.` },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSec) } }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Expected multipart/form-data body." }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Missing image file." }, { status: 400 });
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const validated = validateLogoUpload(buffer, file.type || file.name);
  if (!validated.ok) {
    return NextResponse.json({ error: validated.error }, { status: 400 });
  }

  try {
    const logoUrl = await saveSponsorLogo(
      validated.data.buffer,
      validated.data.ext,
      validated.data.contentType
    );

    return NextResponse.json(
      {
        logoUrl,
        contentType: validated.data.contentType,
        size: validated.data.buffer.length,
      },
      { status: 201 }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to save sponsor logo.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
