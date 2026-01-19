// Shared types for Scope Summit Explorer
// All agents must use these interfaces

// ============ Database Row Types (snake_case to match DB) ============

export interface SessionRow {
  id: string;
  title: string;
  description: string | null;
  track: string | null;
  track_name: string | null;
  track_url: string | null;
  date: string | null;
  start_time: string | null;
  end_time: string | null;
  room: string | null;
  speakers: string[];
  similarity?: number;
}

export interface SpeakerRow {
  id: string;
  name: string;
  title: string | null;
  company: string | null;
  bio: string | null;
  photo_url: string | null;
  session_ids: string[];
  similarity?: number;
}

// ============ Programme Data Types ============

export interface Session {
  id: string;
  title: string;
  description: string;
  track: string;
  date: string; // ISO date string
  startTime: string;
  endTime: string;
  room: string;
  speakers: string[]; // Speaker names
  speakerIds?: string[]; // Speaker IDs if linked
}

export interface Speaker {
  id: string;
  name: string;
  title: string;
  company: string;
  bio: string;
  photoUrl?: string;
  sessionIds?: string[];
}

export interface Exhibitor {
  id: string;
  company: string;
  booth: string;
  description: string;
  category: string;
  website?: string;
  logoUrl?: string;
  sponsorTier?: string; // Signature, Premier, Corporate, Corporate Support
}

export interface Sponsor {
  id: string;
  company: string;
  website?: string;
  logoUrl?: string;
  tier: string; // Signature, Premier, Corporate, Corporate Support
}

export interface MediaPartner {
  id: string;
  name: string;
  website?: string;
  logoUrl?: string;
  category: string; // Official Publication, Lead Sponsoring, Sponsoring, Lead Media Partner, Partnering Org
}

export interface Award {
  id: string;
  company: string;
  projectTitle?: string;
  description?: string;
  year: number;
  awardType: string; // 'Participant Engagement Award', 'Site Innovation Award'
  placement: string; // 'Winner', 'Runner-Up', 'Finalist'
}

export interface Workshop {
  id: string;
  title: string;
  description: string;
  date: string;
  startTime: string;
  endTime: string;
  organizer?: string;
  instructors?: string[];
  registrationUrl?: string;
}

export interface PartneringOrganization {
  id: string;
  name: string;
  website?: string;
  logoUrl?: string;
  description: string;
}

export interface InnovationTheaterSession {
  id: string;
  title: string;
  company: string;
  speakerName?: string;
  speakerTitle?: string;
  date: string;
  startTime: string;
  endTime: string;
  description?: string;
}

export interface TeamMember {
  id: string;
  name: string;
  title: string;
  department: string;
  email?: string;
  photoUrl?: string;
  responsibilities?: string;
}

export interface Track {
  id: string;
  name: string;
  description?: string;
  url?: string;
  sessionCount?: number;
}

// ============ User/Lead Types ============

export interface Lead {
  id: string;
  email: string;
  role: UserRole;
  company?: string;
  interests: string[]; // Track IDs
  createdAt: Date;
  lastActive: Date;
}

export type UserRole =
  | 'site_coordinator'
  | 'study_manager'
  | 'sponsor_cro'
  | 'vendor'
  | 'other';

export interface UserPreferences {
  role: UserRole;
  interests: string[]; // Track IDs
}

// ============ API Types ============

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface SearchResult {
  type: 'session' | 'speaker' | 'exhibitor';
  id: string;
  score: number;
  content: Session | Speaker | Exhibitor;
}

export interface SessionFilters {
  track?: string;
  date?: string;
  search?: string;
}

export interface SpeakerFilters {
  company?: string;
  search?: string;
}

export interface ExhibitorFilters {
  category?: string;
  search?: string;
}

// ============ Scraper Output Types ============

export interface ScraperOutput {
  sessions: Session[];
  speakers: Speaker[];
  exhibitors: Exhibitor[];
  tracks: Track[];
  sponsors: Sponsor[];
  mediaPartners: MediaPartner[];
  partneringOrganizations: PartneringOrganization[];
  awards: Award[];
  workshops: Workshop[];
  innovationTheater: InnovationTheaterSession[];
  scrapedAt: string;
}
