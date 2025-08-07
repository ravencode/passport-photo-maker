import sharp from "sharp";
import { NextRequest } from "next/server";

// Indian passport photo standard: 51mm x 51mm at 300 DPI ≈ 602 x 602 px
const SINGLE_WIDTH = 602;
const SINGLE_HEIGHT = 602;

function bufferToWebP(buffer: Buffer): Promise<Buffer> {
  return sharp(buffer).resize(SINGLE_WIDTH, SINGLE_HEIGHT).webp({ quality: 92 }).toBuffer();
}

function layoutSheet(img: Buffer): Promise<Buffer> {
  // 4x3 grid on an A4-like printable sheet at 300 DPI: 4 columns, 3 rows, margins
  const columns = 4;
  const rows = 3;
  const gutter = 30; // px
  const margin = 40; // px

  const sheetWidth = margin * 2 + columns * SINGLE_WIDTH + (columns - 1) * gutter;
  const sheetHeight = margin * 2 + rows * SINGLE_HEIGHT + (rows - 1) * gutter;

  const composites: sharp.OverlayOptions[] = [];
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < columns; c += 1) {
      composites.push({
        input: img,
        left: margin + c * (SINGLE_WIDTH + gutter),
        top: margin + r * (SINGLE_HEIGHT + gutter),
      });
    }
  }

  return sharp({ create: { width: sheetWidth, height: sheetHeight, channels: 3, background: { r: 255, g: 255, b: 255 } } })
    .composite(composites)
    .png({ quality: 100 })
    .toBuffer();
}

export async function POST(req: NextRequest) {
  const form = await req.formData();
  const file = form.get("file");
  if (!file || !(file instanceof File)) {
    return new Response(JSON.stringify({ error: "File is required" }), { status: 400 });
  }

  const arrayBuffer = await file.arrayBuffer();
  const inputBuffer = Buffer.from(arrayBuffer);
  try {
    const face = await bufferToWebP(inputBuffer);
    const sheet = await layoutSheet(face);
    return new Response(new Uint8Array(sheet), {
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Image processing failed", error);
    return new Response(JSON.stringify({ error: "Processing failed" }), { status: 500 });
  }
}

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

