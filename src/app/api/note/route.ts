import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const NOTE_PATH = path.join(process.cwd(), "data", "note.txt");

function ensureDir() {
  fs.mkdirSync(path.dirname(NOTE_PATH), { recursive: true });
}

export async function GET() {
  ensureDir();
  let text = "";
  if (fs.existsSync(NOTE_PATH)) {
    text = fs.readFileSync(NOTE_PATH, "utf8");
  }
  return NextResponse.json({ text });
}

export async function POST(req: Request) {
  ensureDir();
  const { text } = await req.json();
  fs.writeFileSync(NOTE_PATH, text ?? "", "utf8");
  return NextResponse.json({ ok: true });
}
