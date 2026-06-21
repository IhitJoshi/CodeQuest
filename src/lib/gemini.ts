import { GoogleGenerativeAI } from "@google/generative-ai";
import type {
  CodeReview,
  ExperienceLevel,
  RoadmapTask,
  ScopeValidationResult,
  TaskData,
  TaskSolution,
} from "@/types";

const genAI = process.env.GEMINI_API_KEY
  ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
  : null;

function getModel() {
  if (!genAI) throw new Error("GEMINI_API_KEY is not configured");
  return genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
}

async function generateJSON<T>(prompt: string): Promise<T> {
  const model = getModel();
  const result = await model.generateContent({
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    generationConfig: { responseMimeType: "application/json" },
  });
  const text = result.response.text();
  return JSON.parse(text) as T;
}

const MENTOR_RULES = `
You are a coding mentor for CodeQuest AI. You MUST:
- Teach concepts and encourage problem solving
- Guide users step-by-step, never generate complete projects
- Explain mistakes clearly and promote learning
- Never behave like a coding agent that builds apps for users

You MUST NEVER:
- Generate complete projects or all tasks at once
- Skip important learning steps
- Encourage copy-pasting without understanding
- Provide production-grade code when reviewing beginner tasks
`;

export async function validateProjectScope(
  projectIdea: string,
  techStack: string,
  level: ExperienceLevel
): Promise<ScopeValidationResult> {
  if (!genAI) return mockValidateScope(projectIdea);

  const prompt = `${MENTOR_RULES}

Validate if this project idea is appropriate for a guided learning platform (20-30 tasks max).

Project: ${projectIdea}
Tech Stack: ${techStack}
Level: ${level}

Reject: Instagram/Amazon/Uber clones, full enterprise CRM, full SaaS, large-scale AI products, multi-tenant systems.
Accept: Todo apps, expense trackers, blogs, portfolios, chat apps, weather apps, etc.

Return JSON: { "valid": boolean, "message": string, "reason": string }
If invalid, message should be: "This platform is designed for learning purposes. Please choose a project that can reasonably be completed within approximately 20-30 guided development tasks."`;

  return generateJSON<ScopeValidationResult>(prompt);
}

export async function generateRoadmap(
  projectIdea: string,
  techStack: string,
  level: ExperienceLevel
): Promise<RoadmapTask[]> {
  if (!genAI) return mockRoadmap(projectIdea);

  const prompt = `${MENTOR_RULES}

Generate a learning roadmap with 12-20 sequential tasks for:
Project: ${projectIdea}
Tech Stack: ${techStack}
Level: ${level}

Tasks must be progressive, logical, beginner-friendly, and educational. Never skip important learning steps.
Start with project setup, build incrementally, end with deployment/refactoring.

Return JSON array: [{ "taskNumber": number, "title": string, "objective": string, "difficulty": "beginner"|"intermediate"|"advanced", "estimatedTime": string }]`;

  return generateJSON<RoadmapTask[]>(prompt);
}

export async function generateTaskDetails(
  task: RoadmapTask,
  projectIdea: string,
  techStack: string,
  level: ExperienceLevel
): Promise<Omit<TaskData, "id" | "status" | "hintsUsed" | "savedCode">> {
  if (!genAI) return mockTaskDetails(task, techStack);

  const prompt = `${MENTOR_RULES}

Generate detailed task content for:
Project: ${projectIdea}
Tech Stack: ${techStack}
Level: ${level}
Task ${task.taskNumber}: ${task.title}
Objective: ${task.objective}

Return JSON:
{
  "taskNumber": number,
  "title": string,
  "objective": string,
  "requirements": string[],
  "expectedOutcome": string,
  "learningConcepts": string[],
  "difficulty": "beginner"|"intermediate"|"advanced",
  "estimatedTime": string,
  "hints": [string, string, string],
  "starterCode": string (scaffolding only, NOT a complete solution),
  "language": string
}

Hints must be progressive: hint 1 = small direction, hint 2 = more detail, hint 3 = almost complete strategy. Never reveal full code in hints.`;

  return generateJSON(prompt);
}

export async function reviewCode(
  task: TaskData,
  userCode: string
): Promise<CodeReview> {
  if (!genAI) return mockReview(userCode);

  const prompt = `${MENTOR_RULES}

Review this code submission for a learning task. Be encouraging for beginners. Review against task requirements, not production standards.

Task: ${task.title}
Objective: ${task.objective}
Requirements: ${JSON.stringify(task.requirements)}
Learning Concepts: ${JSON.stringify(task.learningConcepts)}
Expected Outcome: ${task.expectedOutcome}

User Code:
\`\`\`
${userCode}
\`\`\`

Return JSON:
{
  "score": number (0-100),
  "status": "pass"|"needs_improvement"|"failed",
  "strengths": string[],
  "issues": string[],
  "recommendations": string[],
  "learningSuggestions": string[]
}

Pass threshold: 70+. Reward effort. Don't harshly fail beginners.`;

  return generateJSON<CodeReview>(prompt);
}

export async function generateSolution(task: TaskData): Promise<TaskSolution> {
  if (!genAI) return mockSolution(task);

  const prompt = `${MENTOR_RULES}

Generate a COMPLETE, WORKING reference solution for this coding task.
The solution must contain ACTUAL implementation code that fulfills ALL the requirements — not just scaffolding or starter code.

Task: ${task.title}
Objective: ${task.objective}
Requirements: ${JSON.stringify(task.requirements)}
Learning Concepts: ${JSON.stringify(task.learningConcepts)}
Expected Outcome: ${task.expectedOutcome}
${task.language ? `Language: ${task.language}` : ""}

IMPORTANT:
- The "code" field MUST contain a fully working implementation, NOT the starter code template.
- Include meaningful variable names, comments explaining key concepts, and proper structure.
- The code should be educational — annotate with inline comments so the learner understands each part.

Return JSON:
{
  "code": string (complete working solution code with educational comments),
  "explanation": string (step-by-step walkthrough of the solution approach),
  "bestPractices": string[] (3-5 best practices demonstrated in this solution),
  "commonMistakes": string[] (3-5 common mistakes learners make on this task)
}`;

  return generateJSON<TaskSolution>(prompt);
}

function mockValidateScope(projectIdea: string): ScopeValidationResult {
  const rejected = /instagram|amazon|uber|enterprise crm|full saas|multi-tenant/i;
  if (rejected.test(projectIdea)) {
    return {
      valid: false,
      message:
        "This platform is designed for learning purposes. Please choose a project that can reasonably be completed within approximately 20-30 guided development tasks.",
      reason: "Project scope is too large for guided learning.",
    };
  }
  return { valid: true, message: "Great choice! This project is perfect for guided learning." };
}

function mockRoadmap(projectIdea: string): RoadmapTask[] {
  const title = projectIdea || "Expense Tracker";
  return [
    { taskNumber: 1, title: "Project Setup", objective: `Initialize the ${title} project with your chosen tech stack`, difficulty: "beginner", estimatedTime: "20 min" },
    { taskNumber: 2, title: "Folder Structure", objective: "Organize project files and directories", difficulty: "beginner", estimatedTime: "15 min" },
    { taskNumber: 3, title: "Create Layout", objective: "Build the main application layout", difficulty: "beginner", estimatedTime: "25 min" },
    { taskNumber: 4, title: "Build Core Form", objective: "Create the main data entry form", difficulty: "beginner", estimatedTime: "30 min" },
    { taskNumber: 5, title: "Display Data", objective: "Render and list collected data", difficulty: "beginner", estimatedTime: "25 min" },
    { taskNumber: 6, title: "Add State Management", objective: "Manage application state properly", difficulty: "intermediate", estimatedTime: "30 min" },
    { taskNumber: 7, title: "Implement Delete Feature", objective: "Allow users to remove items", difficulty: "beginner", estimatedTime: "20 min" },
    { taskNumber: 8, title: "Local Storage", objective: "Persist data between sessions", difficulty: "intermediate", estimatedTime: "25 min" },
    { taskNumber: 9, title: "Add Filtering", objective: "Filter and search data", difficulty: "intermediate", estimatedTime: "30 min" },
    { taskNumber: 10, title: "Styling & UX", objective: "Improve visual design and user experience", difficulty: "intermediate", estimatedTime: "35 min" },
    { taskNumber: 11, title: "Refactoring", objective: "Clean up and organize code", difficulty: "intermediate", estimatedTime: "30 min" },
    { taskNumber: 12, title: "Deployment", objective: "Deploy your application", difficulty: "advanced", estimatedTime: "40 min" },
  ];
}

function mockTaskDetails(task: RoadmapTask, techStack: string) {
  const lang = techStack.toLowerCase().includes("python") ? "python" : "javascript";
  return {
    taskNumber: task.taskNumber,
    title: task.title,
    objective: task.objective,
    requirements: [
      `Complete the ${task.title.toLowerCase()} implementation`,
      "Follow best practices for your tech stack",
      "Ensure code is readable and well-structured",
    ],
    expectedOutcome: `You will have successfully completed: ${task.objective}`,
    learningConcepts: ["Components", "State Management", "Best Practices"],
    difficulty: task.difficulty,
    estimatedTime: task.estimatedTime,
    hints: [
      "Start by breaking the problem into smaller steps.",
      "Focus on one requirement at a time. Test as you go.",
      "Structure your code with clear naming. Export and import components as needed.",
    ],
    starterCode: lang === "python"
      ? `# ${task.title}\n# ${task.objective}\n\ndef main():\n    pass\n\nif __name__ == "__main__":\n    main()\n`
      : `// ${task.title}\n// ${task.objective}\n\nfunction main() {\n  // Your code here\n}\n\nexport default main;\n`,
    language: lang,
  };
}

function mockReview(code: string): CodeReview {
  const hasContent = code.trim().length > 20;
  const score = hasContent ? 82 : 35;
  return {
    score,
    status: score >= 70 ? "pass" : score >= 50 ? "needs_improvement" : "failed",
    strengths: hasContent
      ? ["Good effort on the implementation", "Code structure shows understanding"]
      : ["Attempted the task"],
    issues: hasContent
      ? ["Consider adding more descriptive variable names", "Add comments for complex logic"]
      : ["Submission appears incomplete", "Missing core requirements"],
    recommendations: hasContent
      ? ["Extract reusable logic into functions", "Add error handling for edge cases"]
      : ["Review the task requirements carefully", "Start with the starter code scaffold"],
    learningSuggestions: ["Practice breaking problems into smaller functions", "Read about naming conventions in your language"],
  };
}

function mockSolution(task: TaskData): TaskSolution {
  const lang = task.language || "javascript";
  const title = task.title || "Task";
  const objective = task.objective || "Complete the implementation";
  const requirements = task.requirements || [];

  // Generate a meaningful mock solution based on task context
  const solutionCode = generateMockSolutionCode(title, objective, requirements, lang);

  return {
    code: solutionCode,
    explanation: `This solution demonstrates how to ${objective.toLowerCase()}. Here's the approach:\n\n` +
      `1. We start by setting up the necessary data structures and variables.\n` +
      `2. The core logic implements ${requirements[0] ? requirements[0].toLowerCase() : 'the main functionality'}.\n` +
      `3. We handle edge cases and validate inputs where appropriate.\n` +
      (requirements[1] ? `4. Additionally, we ${requirements[1].toLowerCase()}.\n` : '') +
      `\nEach part builds on the previous task's work, following best practices for ${lang}.`,
    bestPractices: [
      "Use descriptive variable and function names that convey intent",
      "Keep functions small and focused on a single responsibility",
      "Separate concerns into different modules or functions",
      "Add error handling for edge cases and invalid inputs",
      "Write code that is easy to read and maintain",
    ],
    commonMistakes: [
      "Trying to implement everything at once instead of building incrementally",
      "Not testing each piece of functionality as you build it",
      "Copying code without understanding how it works",
      "Forgetting to handle edge cases like empty inputs or invalid data",
      "Not following consistent naming conventions throughout the code",
    ],
  };
}

function generateMockSolutionCode(title: string, objective: string, requirements: string[], lang: string): string {
  const reqComments = requirements
    .map((r, i) => `${lang === 'python' ? '#' : '//'} ${i + 1}. ${r}`)
    .join('\n');

  if (lang === 'python') {
    return `# Solution: ${title}
# Objective: ${objective}
#
# Requirements addressed:
${reqComments || '# (see task requirements)'}

import json
from typing import Any, Dict, List, Optional


class ${title.replace(/[^a-zA-Z0-9]/g, '')}:
    """${objective}"""

    def __init__(self):
        """Initialize with default state."""
        self.data: List[Dict[str, Any]] = []
        self.initialized = True

    def add_item(self, item: Dict[str, Any]) -> bool:
        """Add a new item after validation."""
        if not item:
            return False
        self.data.append(item)
        return True

    def get_items(self) -> List[Dict[str, Any]]:
        """Return all stored items."""
        return list(self.data)

    def remove_item(self, index: int) -> Optional[Dict[str, Any]]:
        """Remove and return item at the given index."""
        if 0 <= index < len(self.data):
            return self.data.pop(index)
        return None

    def find_items(self, key: str, value: Any) -> List[Dict[str, Any]]:
        """Find items matching a key-value pair."""
        return [item for item in self.data if item.get(key) == value]


def main():
    """Entry point demonstrating usage."""
    app = ${title.replace(/[^a-zA-Z0-9]/g, '')}()

    # Example: Add items
    app.add_item({"name": "Example", "status": "active"})
    app.add_item({"name": "Another", "status": "completed"})

    # Example: Display items
    for item in app.get_items():
        print(f"{item['name']}: {item['status']}")

    print(f"\\nTotal items: {len(app.get_items())}")


if __name__ == "__main__":
    main()
`;
  }

  return `// Solution: ${title}
// Objective: ${objective}
//
// Requirements addressed:
${reqComments || '// (see task requirements)'}

/**
 * ${title} - Complete Implementation
 * This solution demonstrates: ${objective}
 */

// --- Data Layer ---
let items = [];

/**
 * Initialize the application state.
 * Always start with a clean state to avoid stale data issues.
 */
function initialize() {
  items = loadFromStorage() || [];
  render();
}

/**
 * Add a new item with validation.
 * @param {Object} item - The item to add
 * @returns {boolean} Whether the item was successfully added
 */
function addItem(item) {
  if (!item || !item.name) {
    console.error('Invalid item: must have a name property');
    return false;
  }

  const newItem = {
    id: Date.now().toString(),
    ...item,
    createdAt: new Date().toISOString(),
  };

  items.push(newItem);
  saveToStorage();
  render();
  return true;
}

/**
 * Remove an item by its ID.
 * @param {string} id - The ID of the item to remove
 */
function removeItem(id) {
  items = items.filter(item => item.id !== id);
  saveToStorage();
  render();
}

/**
 * Find items matching a search query.
 * @param {string} query - Search text to filter by
 * @returns {Array} Matching items
 */
function findItems(query) {
  const lowerQuery = query.toLowerCase();
  return items.filter(item =>
    item.name.toLowerCase().includes(lowerQuery)
  );
}

// --- Persistence Layer ---
function saveToStorage() {
  try {
    localStorage.setItem('app_data', JSON.stringify(items));
  } catch (e) {
    console.error('Failed to save:', e);
  }
}

function loadFromStorage() {
  try {
    const data = localStorage.getItem('app_data');
    return data ? JSON.parse(data) : null;
  } catch (e) {
    console.error('Failed to load:', e);
    return null;
  }
}

// --- UI Layer ---
function render() {
  const container = document.getElementById('app');
  if (!container) return;

  container.innerHTML = items
    .map(item => \`
      <div class="item">
        <span>\${item.name}</span>
        <button onclick="removeItem('\${item.id}')">Remove</button>
      </div>
    \`)
    .join('');
}

// --- Entry Point ---
initialize();

export { addItem, removeItem, findItems, initialize };
export default initialize;
`;
}
