import { NextResponse } from "next/server";
import sharp from "sharp";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const width = parseInt(formData.get("width") as string) || 0;
    const quality = parseInt(formData.get("quality") as string) || 80;

    if (!file) return NextResponse.json({ error: "No file uploaded" }, { status: 400 });

    const buffer = Buffer.from(await file.arrayBuffer());
    let image = sharp(buffer);

    if (width > 0) {
      image = image.resize({ width, withoutEnlargement: true });
    }

    image = image.jpeg({
      quality: quality,
      mozjpeg: true,           
      chromaSubsampling: '4:4:4', 
      trellisQuantisation: true,  
      overshootDeringing: true,   
      optimiseScans: true,        
      quantisationTable: 3        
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
    return NextResponse.json({ error: "MozJPEG processing failed." }, { status: 500 });
  }
}