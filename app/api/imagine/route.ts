import Replicate from "replicate";
import { NextRequest, NextResponse } from "next/server";

const replicate = new Replicate({ auth: process.env.REPLICATE_API_TOKEN });

export async function POST(req: NextRequest) {
  try {
    const { prompt, style } = await req.json();
    if (!prompt) return NextResponse.json({ error: "Missing prompt" }, { status: 400 });

    if (!process.env.REPLICATE_API_TOKEN) {
      return NextResponse.json(
        { error: "REPLICATE_API_TOKEN not configured" },
        { status: 503 }
      );
    }

    const fullPrompt = style ? `${prompt}, ${style}` : prompt;

    const output = await replicate.run(
      "black-forest-labs/flux-schnell",
      { input: { prompt: fullPrompt, num_outputs: 1 } }
    );

    const urls = Array.isArray(output) ? output : [output];
    return NextResponse.json({ urls });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
