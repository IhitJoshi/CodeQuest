import { NextRequest, NextResponse } from "next/server";
import { generateRoadmap, generateTaskDetails } from "@/lib/gemini";
import type { ExperienceLevel, TaskData } from "@/types";
import { generateId } from "@/lib/utils";

export async function POST(req: NextRequest) {
  try {
    const { projectIdea, techStack, level, description } = await req.json();

    if (!projectIdea || !techStack || !level) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const roadmapTasks = await generateRoadmap(
      projectIdea,
      techStack,
      level as ExperienceLevel
    );

    const tasks: TaskData[] = await Promise.all(
      roadmapTasks.map(async (rt, index) => {
        const details = await generateTaskDetails(rt, projectIdea, techStack, level);
        return {
          id: generateId(),
          ...details,
          status: index === 0 ? "available" : "locked",
          hintsUsed: 0,
        } as TaskData;
      })
    );

    return NextResponse.json({
      project: {
        title: projectIdea,
        description: description || projectIdea,
        techStack,
        experienceLevel: level,
        tasks,
      },
    });
  } catch (error) {
    console.error("Roadmap error:", error);
    return NextResponse.json({ error: "Failed to generate roadmap" }, { status: 500 });
  }
}
