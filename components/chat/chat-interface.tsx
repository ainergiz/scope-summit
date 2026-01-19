"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useRef, useEffect, useState, useMemo } from "react";
import { ChatMessage } from "./chat-message";
import { Button } from "@/components/ui/button";

const suggestedQuestions = [
  "What sessions are about AI in clinical trials?",
  "Who is speaking from Pfizer?",
  "Find sessions on patient recruitment",
  "What talks cover decentralized trials?",
];

export function ChatInterface() {
  // Memoize transport to prevent re-creation on each render
  const transport = useMemo(
    () => new DefaultChatTransport({ api: "/api/chat" }),
    []
  );

  const { messages, sendMessage, status, error } = useChat({
    transport,
  });

  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const isStreaming = status === "streaming" || status === "submitted";

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isStreaming) return;
    sendMessage({ text: input });
    setInput("");
  };

  const handleSuggestedClick = (question: string) => {
    sendMessage({ text: question });
  };

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Messages area */}
      <div className="flex-1 overflow-y-auto px-4 py-6">
        <div className="max-w-3xl mx-auto space-y-6">
          {/* Error display */}
          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
              <strong>Error:</strong> {error.message}
            </div>
          )}

          {messages.length === 0 ? (
            <div className="text-center py-16">
              {/* Animated logo */}
              <div className="relative w-20 h-20 mx-auto mb-6">
                <div className="absolute inset-0 bg-gradient-to-br from-[#FCD34D] to-[#F59E0B] rounded-2xl blur-xl opacity-40 animate-pulse" />
                <div className="relative w-full h-full rounded-2xl bg-gradient-to-br from-[#FCD34D] to-[#F59E0B] flex items-center justify-center shadow-lg shadow-[#FCD34D]/20">
                  <SparklesIcon className="w-10 h-10 text-black" />
                </div>
              </div>

              <h2 className="text-2xl font-bold text-gray-900 mb-3">
                What would you like to discover?
              </h2>
              <p className="text-gray-500 mb-10 max-w-md mx-auto">
                Ask me about sessions, speakers, or topics at SCOPE Summit 2026. I&apos;ll help you find exactly what you&apos;re looking for.
              </p>

              <div className="flex flex-wrap justify-center gap-3 max-w-2xl mx-auto">
                {suggestedQuestions.map((question) => (
                  <Button
                    key={question}
                    variant="outline"
                    onClick={() => handleSuggestedClick(question)}
                    className="border-gray-200 bg-white hover:border-[#FCD34D] hover:bg-[#FCD34D]/5 hover:shadow-md hover:shadow-[#FCD34D]/10 text-gray-700"
                  >
                    {question}
                  </Button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {messages.map((message, i) => (
                <ChatMessage
                  key={message.id}
                  message={message}
                  isStreaming={isStreaming && i === messages.length - 1}
                />
              ))}
              {/* Loading state - show when waiting for response */}
              {status === "submitted" && (
                <LoadingIndicator />
              )}
            </>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input area */}
      <div className="border-t border-gray-200 bg-white px-4 py-4 shadow-lg shadow-gray-200/50">
        <form
          onSubmit={handleSubmit}
          className="max-w-3xl mx-auto flex gap-3"
        >
          <div className="flex-1 relative">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about sessions or speakers..."
              className="w-full px-5 py-3.5 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#FCD34D] focus:ring-4 focus:ring-[#FCD34D]/10 focus:outline-none transition-all text-gray-900 placeholder:text-gray-400"
              disabled={isStreaming}
            />
          </div>
          <Button
            type="submit"
            size="lg"
            disabled={!input.trim() || isStreaming}
            className="bg-gradient-to-r from-[#FCD34D] to-[#F59E0B] text-black font-semibold hover:shadow-lg hover:shadow-[#FCD34D]/30 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none"
          >
            {isStreaming ? (
              <>
                <LoadingSpinner className="w-5 h-5" />
                <span className="sr-only">Sending...</span>
              </>
            ) : (
              <>
                <SendIcon className="w-5 h-5" />
                <span className="hidden sm:inline">Send</span>
              </>
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}

function SparklesIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456ZM16.894 20.567 16.5 21.75l-.394-1.183a2.25 2.25 0 0 0-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 0 0 1.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 0 0 1.423 1.423l1.183.394-1.183.394a2.25 2.25 0 0 0-1.423 1.423Z"
      />
    </svg>
  );
}

function SendIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={2}
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M6 12 3.269 3.125A59.769 59.769 0 0 1 21.485 12 59.768 59.768 0 0 1 3.27 20.875L5.999 12Zm0 0h7.5"
      />
    </svg>
  );
}

function LoadingSpinner({ className }: { className?: string }) {
  return (
    <svg
      className={`animate-spin ${className}`}
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  );
}

function LoadingIndicator() {
  return (
    <div className="flex items-start gap-4">
      {/* AI Avatar */}
      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center flex-shrink-0 shadow-md shadow-amber-200/50">
        <SparklesIcon className="w-5 h-5 text-black animate-pulse" />
      </div>

      {/* Loading content */}
      <div className="flex-1 pt-2">
        <div className="flex items-center gap-3 mb-3">
          <span className="text-gray-600 font-medium">Thinking</span>
          <span className="flex gap-1">
            <span className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
            <span className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
            <span className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
          </span>
        </div>

        {/* Shimmer skeleton */}
        <div className="space-y-3">
          <div className="h-4 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 rounded-lg w-full overflow-hidden relative">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/60 to-transparent -translate-x-full animate-[shimmer_1.5s_infinite]" />
          </div>
          <div className="h-4 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 rounded-lg w-4/5 overflow-hidden relative">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/60 to-transparent -translate-x-full animate-[shimmer_1.5s_infinite]" style={{ animationDelay: "200ms" }} />
          </div>
          <div className="h-4 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 rounded-lg w-3/5 overflow-hidden relative">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/60 to-transparent -translate-x-full animate-[shimmer_1.5s_infinite]" style={{ animationDelay: "400ms" }} />
          </div>
        </div>
      </div>
    </div>
  );
}
