import { NextResponse } from "next/server";
import tinify from "tinify";

// 🔑 REPLACE THIS WITH YOUR KEY (Or use process.env.TINIFY_KEY)
const API_KEY = "RJwXlH2fV991Bsj92D32GXTJ9Cd1yx5Q"; 

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    tinify.key = API_KEY;

    // Convert file to buffer
    const buffer = Buffer.from(await file.arrayBuffer());

    // 1. Send to TinyPNG Cloud
    const source = tinify.fromBuffer(buffer);

    // 2. Receive Optimized Buffer back
    const compressedBuffer = await source.toBuffer();

    // 3. TinyPNG mostly outputs JPEG/PNG. 
    // It detects the best format automatically, but usually keeps original type unless resized.
    return new NextResponse(compressedBuffer, {
      headers: {
        "Content-Type": file.type, // TinyPNG preserves type usually
        "Content-Length": compressedBuffer.length.toString(),
      },
    });

  } catch (error) {
    console.error("TinyPNG Error:", error);
    return NextResponse.json({ 
      error: "TinyPNG failed. Check API Key or Quota." 
    }, { status: 500 });
  }
}