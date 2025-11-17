'use client';

import { useSession } from '@/lib/auth-clients';
import { UIMessage, useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import React, { useEffect, useRef, useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Button } from './ui/button';
import { useRouter } from 'next/navigation';
import { Bot, Image as ImageIcon, Send, User } from 'lucide-react';
import { Streamdown } from 'streamdown';
import { SidebarTrigger } from './ui/sidebar';
import { toast } from 'sonner';
import Image from 'next/image';

interface ChatProps {
  initialMessages?: UIMessage[];
  conversationId: string;
  conversationTitle?: string;
}

const Chat = ({ initialMessages = [], conversationId, conversationTitle = "New Conversation" }: ChatProps) => {
  const { data: session } = useSession();
  const router = useRouter();
  const [input, setInput] = useState("");
  const [isImageMode, setIsImageMode] = useState(false);
  const [promptImage, setPromptImage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { messages, sendMessage, status, error } = useChat({
    id: conversationId,
    messages: initialMessages,
    transport: new DefaultChatTransport({
      api: "/api/chat",
      prepareSendMessagesRequest({ messages, id }) {
        return {
          body: {
            messages: [messages[messages.length - 1]],
            id,
          },
        };
      },
    }),
  });

  // Image generation handler
  const generateImage = async (prompt: string) => {
    setIsImageMode(true);

    try {
      const res = await fetch("/api/image-generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });

      const data = await res.json();

      if (!res.ok || !data.output) {
        toast.error("Image generation failed");
        return;
      }

      // Send image message
      const imgPart: any = {
        type: "tool-imageGenerator",
        image: data.output,
      };

      sendMessage({
        parts: [imgPart],
      });

      toast.success("Image generated!");
    } catch (err) {
      console.error(err);
      toast.error("Failed to generate image");
    }
  };


  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, status]);

  if (!session) return null;


  return (
    <div className="flex flex-col h-screen bg-white">
      {/* Header */}
      <div className="bg-white border-b border-rose-100 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <SidebarTrigger className="-ml-1" />
            <div>
              <h1 className="text-lg font-semibold text-gray-900">{conversationTitle}</h1>
              <p className="text-sm text-rose-500">Chat with AI Assistant</p>
            </div>
          </div>
          <Button
            variant="outline"
            onClick={() => router.push("/dashboard")}
            className="border-rose-200 text-rose-600 hover:bg-rose-50"
          >
            Back to Dashboard
          </Button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-4xl mx-auto space-y-6">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`flex items-start space-x-3 max-w-2xl ${
                  message.role === "user" ? "flex-row-reverse space-x-reverse" : ""
                }`}
              >
                <Avatar className="h-7 w-7 flex-shrink-0">
                  {message.role === "user" ? (
                    <>
                      <AvatarImage src={session.user.image || ""} />
                      <AvatarFallback className="bg-rose-500 text-white text-xs">
                        <User className="h-3 w-3" />
                      </AvatarFallback>
                    </>
                  ) : (
                    <AvatarFallback className="bg-rose-100">
                      <Bot className="h-3 w-3 text-rose-500" />
                    </AvatarFallback>
                  )}
                </Avatar>

                <div
                  className={`rounded-2xl px-4 py-3 ${
                    message.role === "user"
                      ? "bg-rose-500 text-white"
                      : "bg-gray-50 text-gray-900 border border-gray-100"
                  }`}
                >
                  <div className="text-sm leading-relaxed">
                    {message.parts.map((part, i) => {
                      switch (part.type) {
                        case "text":
                          return message.role === "assistant" ? (
                            <Streamdown
                              key={i}
                              className="prose prose-sm max-w-none prose-headings:text-gray-900 prose-p:text-gray-700"
                              parseIncompleteMarkdown
                            >
                              {part.text}
                            </Streamdown>
                          ) : (
                            <span key={i}>{part.text}</span>
                          );

                        case "tool-imageGenerator": {
                          // Safely extract the image payload (could be string or object)
                          const maybeImage = (part as any).image;
                          const imageSrc =
                            typeof maybeImage === "string"
                              ? maybeImage
                              : maybeImage?.url ?? maybeImage?.src ?? null;

                          if (!imageSrc) return null;

                          return (
                            <div
                              key={i}
                              className="relative w-full max-w-md border rounded-lg overflow-hidden mt-2"
                            >
                              <img
                                src={imageSrc}
                                alt="Generated image"
                                className="w-full h-auto object-contain"
                              />
                            </div>
                          ) 
                        }

                        default:
                          return null;
                      }
                      
                    })}
                  </div>
                </div>
              </div>
            </div>
          ))}

          {error && (
            <div className="text-red-500 text-sm">Error: {error.message}</div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input */}
      <div className="bg-white border-t border-rose-100 p-6">
        <form
          onSubmit={(e) => {
            e.preventDefault();

            if (input.trim() && status === "ready") {
              sendMessage({ text: input });
              setInput("");
              setIsImageMode(false);
            }
          }}
          className="max-w-4xl mx-auto"
        >
          <div className="flex space-x-3">
            <input
              className="flex-1 p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-rose-500 focus:border-rose-500 outline-none transition-colors"
              value={input}
              placeholder={
                isImageMode
                  ? "Describe the image you want to generate..."
                  : "Type your message..."
              }
              onChange={(e) => setInput(e.target.value)}
              disabled={status !== "ready"}
            />

            <Button
              type="button"
              disabled={status !== "ready"}
              onClick={() => generateImage(input)}
              className="px-4 bg-blue-500 hover:bg-blue-600 text-white rounded-xl"
            >
              <ImageIcon className="h-4 w-4" />
            </Button>

            <Button
              type="submit"
              disabled={status !== "ready" || !input.trim()}
              className="px-4 bg-rose-500 hover:bg-rose-600 text-white rounded-xl"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Chat;
