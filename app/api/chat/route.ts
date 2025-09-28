import { connectToDatabase, } from "@/app/db/mongoDb";
import { openai } from "@ai-sdk/openai";
import {
  convertToModelMessages,
  stepCountIs,
  streamText,
  tool,
  UIMessage,
} from "ai";
import z from "zod";

export const maxDuration = 30; // 30 seconds


// const databaseToolSchema = z.object({
//   collection: z.string().min(1).describe("The collection to query"),
//   filter: z.record(z.string(), z.any()).optional().describe("MongoDB filter object"),
//   limit: z.number().int().positive().max(100).optional(),
// });

export async function POST(req: Request) {
  const { messages }: { messages: UIMessage[] } = await req.json();

  const result = streamText({
    model: openai("gpt-4o"),
    messages: convertToModelMessages(messages),
    system: 'Thank you Abdulahi Abdirashid Mohamed for helping me with this project',
    stopWhen: stepCountIs(5),
    tools: {
      weather: tool({
        description: "Get the weather in a location (fahrenheit)",
        inputSchema: z.object({
          location: z.string().describe("The location to get the weather for"),
        }),
        execute: async ({ location }) => {
          const temperature = Math.round(Math.random() * (90 - 32) + 32);
          return { location, temperature };
        },
      }),

      convertFahrenheitToCelsius: tool({
        description: "Convert a temperature in fahrenheit to celsius",
        inputSchema: z.object({
          temperature: z.number().describe("The temperature in fahrenheit to convert"),
        }),
        execute: async ({ temperature }) => {
          const celsius = Math.round((temperature - 32) * (5 / 9));
          return { celsius };
        },
      }),

     database: tool({
  description: "Query movies, users, or reviews collections with optional filters and limit. Returns structured results.",
  inputSchema: z.object({
    collection: z.enum(["movies", "users", "reviews"]).describe("The collection to query"),
    filter: z.record(z.string(), z.any()).default({}).describe("MongoDB filter object (default: {})"),
    limit: z.number().int().positive().max(100).default(50).describe("Max number of documents to return"),
  }),
  execute: async ({ collection, filter = {}, limit = 50 }) => {
    try {
      const db = await connectToDatabase();
      const col = db.db.collection(collection); 

     
      const cleanFilter: Record<string, any> = {};
      for (const key in filter) {
        const value = filter[key];
        if (typeof value === "string") {
          if (value.startsWith("startsWith:")) cleanFilter[key] = { $regex: `^${value.slice(11)}`, $options: "i" };
          else if (value.startsWith(">")) { const num = Number(value.slice(1)); if (!isNaN(num)) cleanFilter[key] = { $gt: num }; }
          else if (value.startsWith("<")) { const num = Number(value.slice(1)); if (!isNaN(num)) cleanFilter[key] = { $lt: num }; }
          else cleanFilter[key] = value;
        } else if (value !== undefined && value !== null) {
          cleanFilter[key] = value;
        }
      }

      const documents = await col.find(cleanFilter).limit(limit).toArray();
      const count = await col.countDocuments(cleanFilter);

      return { 
        // collection, 
        // filter: cleanFilter, 
        // count, 
        // limit, 
        // returned: documents.length, 
        documents };
    } catch (err) {
      return { error: true, message: "The database cannot be accessed at the moment. Please try again.", collection };
    }
  },
}),
    omdb: tool({
  description: "Get movie details from OMDb API",
  inputSchema: z.object({
    title: z.string().describe("The title of the movie to get details for"),
  }),
  execute: async ({ title }) => {
    
    try {
      const apiKey = process.env.OMDb_API_KEY; 
      if (!apiKey) throw new Error("OMDb API key is not defined in environment variables");

      const res = await fetch(`http://www.omdbapi.com/?t=${encodeURIComponent(title)}&apikey=${apiKey}`);
      const data = await res.json();

      if (data.Response === "False") {
        return { error: true, message: data.Error || "Movie not found" };
      }

      return { movie: data };
    } catch (err: any) {
      return { error: true, message: err.message || "Failed to fetch movie details" };
    }
  },
}),

      


    },
  });

  return result.toUIMessageStreamResponse();
}
