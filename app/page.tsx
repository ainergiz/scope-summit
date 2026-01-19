import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

// LinkedIn icon component
function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="currentColor"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

// Arrow icon
function ArrowRightIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
    </svg>
  );
}

// Message icon for chat
function MessageIcon({ className }: { className?: string }) {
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
        d="M8.625 12a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H8.25m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H12m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 0 1-2.555-.337A5.972 5.972 0 0 1 5.41 20.97a5.969 5.969 0 0 1-.474-.065 4.48 4.48 0 0 0 .978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25Z"
      />
    </svg>
  );
}

// Calendar icon
function CalendarIcon({ className }: { className?: string }) {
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
        d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5"
      />
    </svg>
  );
}

// Users icon
function UsersIcon({ className }: { className?: string }) {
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
        d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z"
      />
    </svg>
  );
}

// Sparkles icon for AI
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

// Bolt icon for speed
function BoltIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="m3.75 13.5 10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75Z" />
    </svg>
  );
}

const features = [
  {
    icon: MessageIcon,
    title: "Natural Language Search",
    description: "Ask questions like you would to a colleague. Our AI understands context and intent.",
  },
  {
    icon: BoltIcon,
    title: "Instant Results",
    description: "Semantic search across 1,200+ sessions finds exactly what you need in milliseconds.",
  },
  {
    icon: UsersIcon,
    title: "Speaker Discovery",
    description: "Find experts by topic, company, or research area. Connect with the right people.",
  },
];

const stats = [
  { value: "1,244", label: "Sessions" },
  { value: "695", label: "Speakers" },
  { value: "25", label: "Tracks" },
  { value: "306", label: "Exhibitors" },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden bg-gradient-to-b from-amber-50/50 via-white to-white text-gray-900">
      {/* Subtle background pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(#FCD34D_0.5px,transparent_0.5px)] [background-size:24px_24px] opacity-20" />

      {/* Warm gradient accents */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-amber-200/30 rounded-full blur-3xl" />
      <div className="absolute bottom-40 right-1/4 w-80 h-80 bg-orange-200/20 rounded-full blur-3xl" />

      {/* Header */}
      <header className="relative w-full px-6 py-5 flex items-center justify-between z-10">
        <div className="flex items-center gap-2">
          <div className="bg-gradient-to-br from-[#FCD34D] to-[#F59E0B] p-2 rounded-lg shadow-md shadow-amber-200/50">
            <SparklesIcon className="w-5 h-5 text-black" />
          </div>
          <span className="font-semibold text-lg text-gray-900">Scope Summit Explorer</span>
        </div>
        <div className="flex items-center gap-6">
          <a
            href="https://www.linkedin.com/company/delfa-ai"
            target="_blank"
            rel="noopener noreferrer"
            className="text-gray-500 hover:text-amber-600 transition-colors"
            aria-label="Delfa on LinkedIn"
          >
            <LinkedInIcon className="w-5 h-5" />
          </a>
          <a
            href="https://www.delfa.ai"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-gray-500 hover:text-amber-600 transition-colors"
          >
            Delfa AI
          </a>
        </div>
      </header>

      {/* Hero Section */}
      <main className="relative flex-1 flex flex-col items-center justify-center px-6 py-20 z-10">
        <div className="max-w-4xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-100 border border-amber-200 text-sm font-medium text-amber-800 mb-8">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-500 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
            </span>
            SCOPE Summit 2026 • Feb 2-5, Orlando
          </div>

          {/* Headline */}
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight mb-6 text-gray-900">
            Navigate the Summit
            <br />
            <span className="bg-gradient-to-r from-amber-500 to-orange-500 bg-clip-text text-transparent">with AI</span>
          </h1>

          {/* Subheadline */}
          <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto leading-relaxed">
            Stop scrolling through endless PDFs. Ask questions, discover sessions,
            and find the speakers that matter to you.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <Button
              asChild
              size="lg"
              className="bg-gradient-to-r from-amber-400 to-orange-500 text-black font-semibold hover:from-amber-500 hover:to-orange-600 shadow-lg shadow-amber-300/50 group"
            >
              <Link href="/chat">
                <SparklesIcon className="w-5 h-5" />
                Start Exploring
                <ArrowRightIcon className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="border-gray-300 bg-white text-gray-700 hover:bg-gray-50 hover:border-amber-400 hover:text-gray-900 shadow-sm"
            >
              <a
                href="https://www.delfa.ai"
                target="_blank"
                rel="noopener noreferrer"
              >
                Meet Us at Booth #TBD
              </a>
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 max-w-2xl mx-auto mb-20">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-amber-500 to-orange-500 bg-clip-text text-transparent stat-value">{stat.value}</div>
                <div className="text-sm text-gray-500 mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Features */}
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 px-4">
          {features.map((feature, index) => (
            <Card
              key={feature.title}
              className="bg-white border-gray-200 shadow-lg shadow-gray-200/50 hover:shadow-xl hover:shadow-amber-200/30 hover:border-amber-300 transition-all duration-300 hover:-translate-y-1"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <CardContent className="p-8 text-center">
                <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-amber-100 to-orange-100 flex items-center justify-center mx-auto mb-5 border border-amber-200">
                  <feature.icon className="w-7 h-7 text-amber-600" />
                </div>
                <h3 className="font-semibold text-lg text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Demo Preview */}
        <div className="mt-20 max-w-3xl mx-auto px-4 w-full">
          <Card className="bg-white border-gray-200 shadow-xl shadow-amber-100/50">
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center flex-shrink-0 shadow-md shadow-amber-200/50">
                  <SparklesIcon className="w-5 h-5 text-black" />
                </div>
                <div className="flex-1">
                  <p className="text-gray-700 font-medium mb-3">Try asking:</p>
                  <div className="flex flex-wrap gap-2">
                    {[
                      "Sessions about AI in clinical trials",
                      "Speakers from Pfizer",
                      "Patient recruitment best practices",
                      "Decentralized trial technologies"
                    ].map((q) => (
                      <Button
                        key={q}
                        asChild
                        variant="outline"
                        size="sm"
                        className="border-gray-200 bg-gray-50 text-gray-700 hover:border-amber-400 hover:bg-amber-50 hover:text-amber-800"
                      >
                        <Link href="/chat">{q}</Link>
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative w-full px-6 py-8 border-t border-gray-200 z-10 bg-white/50 backdrop-blur-sm">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-sm text-gray-500">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center">
                <SparklesIcon className="w-3.5 h-3.5 text-black" />
              </div>
              <span>Powered by</span>
              <a
                href="https://www.delfa.ai"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-gray-700 hover:text-amber-600 transition-colors"
              >
                Delfa AI
              </a>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <a
              href="https://www.linkedin.com/company/delfa-ai"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-400 hover:text-amber-600 transition-colors"
              aria-label="Delfa on LinkedIn"
            >
              <LinkedInIcon className="w-5 h-5" />
            </a>
            <span className="text-gray-500 text-sm">SCOPE Summit 2026</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
