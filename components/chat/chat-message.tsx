"use client";

import type { UIMessage } from "ai";
import { Streamdown } from "streamdown";
import { SessionCard } from "./session-card";
import { SpeakerCard } from "./speaker-card";
import type { SessionRow, SpeakerRow } from "@/src/types";

interface ChatMessageProps {
  message: UIMessage;
  isStreaming: boolean;
}

export function ChatMessage({ message, isStreaming }: ChatMessageProps) {
  const isUser = message.role === "user";

  // Get content from parts array, or fall back to empty array
  const parts = message.parts ?? [];

  return (
    <div
      className={`flex gap-3 ${isUser ? "flex-row-reverse" : ""}`}
    >
      {/* Avatar */}
      <div
        className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
          isUser ? "bg-gray-200" : "bg-[#FCD34D]"
        }`}
      >
        {isUser ? (
          <UserIcon className="w-4 h-4 text-gray-600" />
        ) : (
          <SparklesIcon className="w-4 h-4 text-gray-800" />
        )}
      </div>

      {/* Message content */}
      <div
        className={`flex-1 max-w-[85%] ${isUser ? "text-right" : ""}`}
      >
        {parts.length === 0 && isUser && (
          <div className="inline-block bg-gray-100 rounded-2xl px-4 py-2 text-gray-900">
            {/* Fallback for empty parts */}
          </div>
        )}
        {parts.map((part, i) => {
          if (part.type === "text") {
            if (isUser) {
              return (
                <div
                  key={i}
                  className="inline-block bg-gray-100 rounded-2xl px-4 py-2 text-gray-900"
                >
                  {part.text}
                </div>
              );
            }
            return (
              <div key={i} className="prose prose-sm max-w-none">
                <Streamdown>{part.text}</Streamdown>
              </div>
            );
          }

          if (part.type === "tool-invocation") {
            // Show loading state while tool is executing
            if (part.state === "input-available" || part.state === "input-streaming") {
              return (
                <div key={i} className="mt-2 text-sm text-gray-500">
                  <span className="inline-flex items-center gap-2">
                    <LoadingSpinner className="w-4 h-4" />
                    Searching...
                  </span>
                </div>
              );
            }

            // Render results when tool completes
            if (part.state === "output-available" && part.output) {
              const result = part.output as
                | { type: "sessions"; results: SessionRow[] }
                | { type: "speakers"; results: SpeakerRow[] };

              if (result.type === "sessions") {
                return (
                  <div key={i} className="mt-3 grid gap-3">
                    {result.results.map((session) => (
                      <SessionCard key={session.id} session={session} />
                    ))}
                  </div>
                );
              }

              if (result.type === "speakers") {
                return (
                  <div key={i} className="mt-3 grid gap-3">
                    {result.results.map((speaker) => (
                      <SpeakerCard key={speaker.id} speaker={speaker} />
                    ))}
                  </div>
                );
              }
            }

            // Handle errors
            if (part.state === "output-error") {
              return (
                <div key={i} className="mt-2 text-sm text-red-500">
                  Error searching. Please try again.
                </div>
              );
            }
          }

          return null;
        })}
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

function UserIcon({ className }: { className?: string }) {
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
        d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z"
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
