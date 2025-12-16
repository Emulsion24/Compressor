import { NextResponse } from "next/server";
import sharp from "sharp";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;
    const width = parseInt(formData.get("width") as string) || 0;
    const quality = parseInt(formData.get("quality") as string) || 80;

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    let image = sharp(buffer);

    // Resize if needed
    if (width > 0) {
      image = image.resize({ width, withoutEnlargement: true });
    }

    // 🚀 THE MOZJPEG TECHNIQUE
    // This creates much smaller JPEGs than standard settings
    image = image.jpeg({
      quality: quality,
      mozjpeg: true,           // Use Mozilla's advanced encoder
      chromaSubsampling: '4:4:4', // Prevents color bleeding (crisper text)
      trellisQuantisation: true,  // Advanced compression algorithm
      overshootDeringing: true,   // Removes "halo" artifacts around edges
      optimiseScans: true,        // Progressive loading (better for web)
      quantisationTable: 3        // High-quality quantization table
    });

    const compressedBuffer = await image.toBuffer();

    return new NextResponse(compressedBuffer, {
      headers: {
        "Content-Type": "image/jpeg",
        "Content-Length": compressedBuffer.length.toString(),
      },
    });

  } catch (error) {
    console.error("MozJPEG Error:", error);
    return NextResponse.json({ error: "Compression failed" }, { status: 500 });
  }
}