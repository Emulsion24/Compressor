import { NextResponse } from "next/server";
import { Jimp } from "jimp";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const width = parseInt(formData.get("width") as string) || 0;
    const quality = parseInt(formData.get("quality") as string) || 80;
    let format = (formData.get("format") as string) || "jpeg";

    if (!file) return NextResponse.json({ error: "No file uploaded" }, { status: 400 });

    if (format === 'webp' || format === 'avif') format = 'jpeg'; // Jimp fallback

    const buffer = Buffer.from(await file.arrayBuffer());
    const image = await Jimp.read(buffer);

    if (width > 0) {
      image.resize({ w: width });
    }

    image.quality = quality; 

    const mime = format === 'png' ? "image/png" : "image/jpeg";
    const data = await image.getBuffer(mime);

    return new NextResponse(data, {
      headers: { 
        "Content-Type": mime,
        "Content-Length": data.length.toString()
      },
    });

  } catch (error) {
    console.error("Jimp Error Details:", error); 
    return NextResponse.json({ error: "Jimp processing failed." }, { status: 500 });
  }
}