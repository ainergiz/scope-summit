import type { SpeakerRow } from "@/src/types";

interface SpeakerCardProps {
  speaker: SpeakerRow;
}

export function SpeakerCard({ speaker }: SpeakerCardProps) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex gap-3">
        {/* Photo placeholder or actual image */}
        <div className="flex-shrink-0">
          {speaker.photo_url ? (
            <img
              src={speaker.photo_url}
              alt={speaker.name}
              className="w-12 h-12 rounded-full object-cover"
            />
          ) : (
            <div className="w-12 h-12 rounded-full bg-[#FCD34D]/20 flex items-center justify-center">
              <span className="text-lg font-medium text-gray-600">
                {speaker.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .slice(0, 2)}
              </span>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-gray-900 truncate">
            {speaker.name}
          </h3>
          {(speaker.title || speaker.company) && (
            <p className="text-sm text-gray-600 truncate">
              {[speaker.title, speaker.company].filter(Boolean).join(" at ")}
            </p>
          )}
        </div>
      </div>

      {/* Bio snippet */}
      {speaker.bio && (
        <p className="mt-3 text-sm text-gray-600 line-clamp-2">{speaker.bio}</p>
      )}
    </div>
  );
}
