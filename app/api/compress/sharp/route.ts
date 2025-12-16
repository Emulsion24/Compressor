import { NextResponse } from "next/server";
import sharp from "sharp";

// ❌ DO NOT write "export default function handler..."
// ✅ DO use "export async function POST..."

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;
    const width = parseInt(formData.get("width") as string) || 0;
    const quality = parseInt(formData.get("quality") as string) || 80;
    const format = (formData.get("format") as string) || "webp";

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    let image = sharp(buffer);

    if (width > 0) {
      image = image.resize({ width: width, withoutEnlargement: true });
    }

    // Explicitly casting format to any to satisfy TypeScript for dynamic method calls
    // or using specific conditional checks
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
    console.error("Compression error:", error);
    return NextResponse.json({ error: "Compression failed" }, { status: 500 });
  }
}