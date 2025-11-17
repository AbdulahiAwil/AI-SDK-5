import { db } from "@/db/drizzle";
import { conversation } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { nanoid } from "nanoid";

export async function createConversation(userId: string, title?: string) {

    const conversationId = nanoid();

    // Insert a new conversation into the database
    await db.insert(conversation)
    .values({
        id: conversationId,
        title: title || "New Conversation",
        userId,
    })

    return conversationId;

}

export async function getConversations(userId: string) {

    return await db.select()
    .from(conversation)
    .where(eq(conversation.userId, userId))
    .orderBy(desc(conversation.updatedAt));
}

export async function getUserConversationById(conversationId: string, userId: string) {

    const result = await db.select()
    .from(conversation)
    .where(eq(conversation.id, conversationId))
    .limit(1);

    const conv = result[0];
    if (!conv || conv.userId !== userId) {
        return null;
    }
    return conv;
}