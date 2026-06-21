import { NextRequest, NextResponse } from "next/server";
import { validateProjectScope } from "@/lib/gemini";
import type { ExperienceLevel } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const { projectIdea, techStack, level } = await req.json();

    if (!projectIdea || !techStack || !level) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const result = await validateProjectScope(
      projectIdea,
      techStack,
      level as ExperienceLevel
    );

    return NextResponse.json(result);
  } catch (error) {
    console.error("Validation error:", error);
    return NextResponse.json({ error: "Failed to validate project" }, { status: 500 });
  }
}
