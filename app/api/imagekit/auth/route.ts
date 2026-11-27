// app/api/imagekit/auth/route.ts
import ImageKit from "imagekit";
import { NextResponse } from "next/server";

const ik = new ImageKit({
  publicKey: process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY!,
  privateKey: process.env.IMAGEKIT_PRIVATE_KEY!,
  urlEndpoint: process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT!,
});

export async function GET() {
  return NextResponse.json(ik.getAuthenticationParameters());
}

export async function DELETE(req: Request) {
  const { fileId } = await req.json();
  try { await ik.deleteFile(fileId); return NextResponse.json({ ok: true }); }
  catch { return NextResponse.json({ ok: false }, { status: 500 }); }
}
