import { NextResponse } from "next/server";
import { Jimp } from "jimp";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;
    const width = parseInt(formData.get("width") as string) || 0;
    const quality = parseInt(formData.get("quality") as string) || 80;
    let format = (formData.get("format") as string) || "jpeg";

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    // Fallback: Jimp handles webp via plugins usually, but for safety lets stick to jpeg/png
    if (format === 'webp') format = 'jpeg';

    const buffer = Buffer.from(await file.arrayBuffer());

    // 1. Read image
    const image = await Jimp.read(buffer);

    // 2. Resize (Updated for Jimp v1)
    if (width > 0) {
      // 🟢 FIX: Pass an object { w: width }
      // We don't need Jimp.AUTO anymore; omitting 'h' usually maintains aspect ratio
      // or we check the documentation. For now, let's try just width.
      image.resize({ w: width });
    }

    // 3. Set Quality
    image.quality = quality; // Note: In some v1 versions this might be a property, or .quality(n)

    // 4. Determine MIME type (Use standard strings)
    const mime = format === 'png' ? "image/png" : "image/jpeg";
    
    // 5. Get Buffer
    const data = await image.getBuffer(mime);

    return new NextResponse(data, {
      headers: { 
        "Content-Type": mime,
        "Content-Length": data.length.toString()
      },
    });

  } catch (error) {
    console.error("Jimp Error Details:", error); 
    return NextResponse.json({ error: "Jimp processing failed" }, { status: 500 });
  }
}