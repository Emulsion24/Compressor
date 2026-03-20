import { NextResponse } from "next/server";
import tinify from "tinify";

tinify.key = process.env.TINIFY_KEY || "RJwXlH2fV991Bsj92D32GXTJ9Cd1yx5Q";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) return NextResponse.json({ error: "No file uploaded" }, { status: 400 });

    const buffer = Buffer.from(await file.arrayBuffer());
    const source = tinify.fromBuffer(buffer);
    const compressedBuffer = await source.toBuffer();

    return new NextResponse(compressedBuffer, {
      headers: {
        "Content-Type": file.type || "image/jpeg", 
        "Content-Length": compressedBuffer.length.toString(),
      },
    });

  } catch (error) {
    console.error("TinyPNG Error:", error);
    return NextResponse.json({ error: "TinyPNG failed. Check API Key or Quota limit." }, { status: 500 });
  }
}