import { NextRequest, NextResponse } from "next/server";
import { reviewCode } from "@/lib/gemini";
import type { TaskData } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const { task, code } = await req.json();

    if (!task || !code) {
      return NextResponse.json({ error: "Missing task or code" }, { status: 400 });
    }

    const review = await reviewCode(task as TaskData, code);
    return NextResponse.json(review);
  } catch (error) {
    console.error("Review error:", error);
    return NextResponse.json({ error: "Failed to review code" }, { status: 500 });
  }
}
