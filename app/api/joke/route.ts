import { openai } from "@ai-sdk/openai";
import { generateText } from "ai";

export async function POST(request: Request) {
  const body = await request.json();
  const prompt = body.prompt || "Tell me a random funny dad joke.";

  const { text } = await generateText({
    model: openai("gpt-4o"),
    prompt,
  });

  return Response.json({ joke: text });
}
