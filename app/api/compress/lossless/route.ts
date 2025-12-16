import { NextResponse } from "next/server";
import sharp from "sharp";

// ✅ CORRECT: Exporting a named function "POST"
// ❌ WRONG: Do NOT write "export default function..."

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;
    const format = (formData.get("format") as string) || "webp";

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    let image = sharp(buffer);

    // 🟢 LOSSLESS LOGIC
    if (format === 'webp') {
        image = image.webp({ lossless: true, quality: 100 }); 
    } 
    else if (format === 'avif') {
        image = image.avif({ lossless: true, quality: 100 });
    } 
    else if (format === 'png') {
        image = image.png({ compressionLevel: 9, adaptiveFiltering: true, palette: false });
    }
    else if (format === 'jpeg') {
        // JPEG cannot be truly lossless, but we max out quality
        image = image.jpeg({ quality: 100, mozjpeg: true });
    }

    const compressedBuffer = await image.toBuffer();

    return new NextResponse(compressedBuffer, {
      headers: {
        "Content-Type": `image/${format}`,
        "Content-Length": compressedBuffer.length.toString(),
      },
    });

  } catch (error) {
    console.error("Lossless Error:", error);
    return NextResponse.json({ error: "Lossless compression failed" }, { status: 500 });
  }
}