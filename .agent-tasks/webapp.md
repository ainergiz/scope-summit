# AGENT B: WEB APP UI

You are working in /Users/ainergiz/LocalStorage/Documents/content-machine/scope-summit

## Your Task
Build the UI components and pages for the Scope Summit Explorer.

## Pages to Create

### 1. Landing Page (`/app/page.tsx`)
- Hero section: "Navigate Scope Summit with AI"
- Value props: Find sessions, discover speakers, build your agenda
- Email CTA button leading to registration
- Subtle Delfa branding: "Powered by Delfa AI"

### 2. Onboarding (`/app/onboarding/page.tsx`)
- Step 1: Role selection (Site Coordinator, Study Manager, Sponsor/CRO, Vendor, Other)
- Step 2: Track interests (multi-select from tracks)
- Progress indicator
- Store preferences in cookies/localStorage for now

### 3. Main App Layout (`/app/(app)/layout.tsx`)
- Tab navigation: Chat | Sessions | Speakers | Exhibitors
- Mobile-friendly bottom nav

### 4. Chat Page (`/app/(app)/chat/page.tsx`)
- Message list with user/assistant bubbles
- Input field with send button
- Suggested questions based on interests
- Loading state for streaming

### 5. Browse Pages
- `/app/(app)/sessions/page.tsx` - Filterable by track, day, search
- `/app/(app)/speakers/page.tsx` - Searchable with company filter
- `/app/(app)/exhibitors/page.tsx` - Category filters

## Constraints
- Use mock data for now (create in /lib/mock-data.ts)
- Types are in /src/types/index.ts
- Mobile-first with Tailwind CSS
- Keep components simple and reusable
