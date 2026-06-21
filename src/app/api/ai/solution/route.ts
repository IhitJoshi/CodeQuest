import { NextRequest, NextResponse } from "next/server";
import { generateSolution } from "@/lib/gemini";
import type { TaskData } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const { task } = await req.json();

    if (!task) {
      return NextResponse.json({ error: "Missing task" }, { status: 400 });
    }

    const solution = await generateSolution(task as TaskData);
    return NextResponse.json(solution);
  } catch (error) {
    console.error("Solution error:", error);
    return NextResponse.json({ error: "Failed to generate solution" }, { status: 500 });
  }
}
