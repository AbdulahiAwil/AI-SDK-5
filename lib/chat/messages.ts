

// Load messages for a specific conversation

import { db } from "@/db/drizzle";
import { conversation, message } from "@/db/schema";
import { UIMessage } from "ai";
import { eq } from "drizzle-orm";

export async function loadChat(conversationId: string) : Promise<UIMessage[]> {
    const messages = await db.
    select()
    .from(message)
    .where(eq(message.conversationId, conversationId))
    .orderBy(message.createdAt);

    return messages.map((message)=> ({
        id: message.id,
        role : message.role as 'user' | 'assistant',
        parts : [{type: 'text', text: message.content}]
    }))
}

export const saveChat= async ({chatId, messages}: {chatId: string, messages: UIMessage[]}) : Promise<void> => {

   
    // GET THE CONVERSATION TO GET USER ID
    const conv = await db
    .select({userId: conversation.userId})
    .from(conversation)
    .where(eq(conversation.id, chatId))
    .limit(1)

     if(conv.length === 0) {
        throw new Error('Conversation not found');
    }

    // Geting existing messages to avoid duplicates

    const existingMessages = await db
    .select({id: message.id})
    .from(message)
    .where(eq(message.conversationId, chatId))

    const existingMessageIds = existingMessages.map((m) => m.id);

    // Only save new messages

    const newMessages = messages.filter((msg) => !existingMessageIds.includes(msg.id!));

    if(newMessages.length > 0) {
        // Transform messages to fit the database schema

        const messageData = newMessages.map((msg) => {
            // Find text part in the message

            const textPart = msg.parts.find((part) => part.type === 'text');
            const content = textPart?.text || '';

            return {
                id: msg.id,
                content,
                role: msg.role,
                conversationId: chatId,
                userId: conv[0].userId,
            }

        })

        // Insert new messages into the database

        await db.insert(message).values(messageData);
    }

    // Update conversation's updatedAt timestamp
    await db.update(conversation)
    .set({updatedAt: new Date()})
    .where(eq(conversation.id, chatId));


    
}