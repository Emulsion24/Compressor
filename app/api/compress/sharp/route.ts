import { NextResponse } from "next/server";
import sharp from "sharp";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const width = parseInt(formData.get("width") as string) || 0;
    const quality = parseInt(formData.get("quality") as string) || 80;
    const format = (formData.get("format") as string) || "webp";

    if (!file) return NextResponse.json({ error: "No file uploaded" }, { status: 400 });

    const buffer = Buffer.from(await file.arrayBuffer());
    let image = sharp(buffer);

    if (width > 0) {
      image = image.resize({ width: width, withoutEnlargement: true });
    }

    if (format === 'jpeg') {
        image = image.jpeg({ quality });
    } else if (format === 'png') {
        image = image.png({ quality });
    } else {
        image = image.webp({ quality });
    }

    const compressedBuffer = await image.toBuffer();

    return new NextResponse(compressedBuffer, {
      headers: {
        "Content-Type": `image/${format}`,
        "Content-Length": compressedBuffer.length.toString(),
      },
    });

  } catch (error) {
    console.error("Sharp Compression Error:", error);
    return NextResponse.json({ error: "Compression failed for this file." }, { status: 500 });
  }
}