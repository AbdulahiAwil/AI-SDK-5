import { db } from "@/db/drizzle";
import { schema } from "@/db/schema";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";


export const auth = betterAuth({
    
    emailAndPassword: { 
    enabled: true, 
    minPasswordLength: 2,
    maxPasswordLength: 100,
   }, 
    database: drizzleAdapter(db, {
        provider: "pg", // or "mysql", "sqlite"
        schema, // your Drizzle schema
    }),

     socialProviders: {
        google: { 
            clientId: process.env.GOOGLE_CLIENT_ID as string, 
            clientSecret: process.env.GOOGLE_CLIENT_SECRET as string, 
            accessType: "offline",
            prompt: "select_account consent",
        }, 
    },
    plugins: [
        nextCookies(),
    ],
});