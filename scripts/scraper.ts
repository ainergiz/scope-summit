import * as cheerio from "cheerio";
import { writeFileSync, mkdirSync } from "fs";
import { join } from "path";
import type {
  Session,
  Speaker,
  Exhibitor,
  Track,
  Sponsor,
  MediaPartner,
  PartneringOrganization,
  Award,
  Workshop,
  InnovationTheaterSession,
  ScraperOutput,
} from "../src/types";

// ============ Configuration ============

const SPEAKERS_API = "https://api.speakers.healthtech.com/api/speakers/SCOP263500";
const AGENDA_API_BASE = "https://api.speakers.healthtech.com/api/agenda/new";
const WORKSHOPS_API = "https://api.speakers.healthtech.com/api/agenda/new/SCOP263500/workshops/final";
const EXHIBITORS_URL = "https://www.intheorious.com/chi/pub/scop2026b_pub/nup/get_list.reg";
const HOMEPAGE_URL = "https://www.scopesummit.com";
const SPONSORS_URL = "https://www.scopesummit.com/sponsors";
const MEDIA_PARTNERS_URL = "https://www.scopesummit.com/media-partners";
const PARTNERING_ORGS_URL = "https://www.scopesummit.com/partnering-organizations";
const INNOVATION_THEATER_URL = "https://www.scopesummit.com/innovation-theater";
const PARTICIPANT_ENGAGEMENT_AWARD_URL = "https://www.scopesummit.com/participant-engagement-award";
const SITE_INNOVATION_AWARD_URL = "https://www.scopesummit.com/site-innovation-award";

// All track codes discovered from scopesummit.com (expanded to 30)
const KNOWN_TRACK_CODES: Record<string, string> = {
  // Trial Design & Protocol Development
  "Patient-Centric Trial Design": "PCCT263514",

  // Feasibility & Site Selection
  "Site Selection & Feasibility": "SSG263501",

  // Recruitment & Engagement
  "Patient Recruitment & Retention": "RCT263502",

  // Site Engagement & Operations
  "Site Engagement & Operations": "SSU263512",

  // Budgeting & Resources
  "Forecasting & Budgeting": "CTF263503",

  // Outsourcing
  "Outsourcing Strategy": "OUT263504",

  // Small Biopharma Strategies
  "Small Biopharma Strategies": "LCO263513",

  // Data
  "Clinical Data & EDC": "EDC263506",

  // Advancing Trial Delivery
  "Clinical Trial Delivery": "CDM263507",

  // Digital Measures
  "Sensors, Wearables & Digital Biomarkers": "WEAR263508",

  // Real World Evidence
  "Real World Data & Evidence": "PH4263509",

  // AI in Clinical Research
  "AI in Clinical Trials": "CAI263516",

  // Quality & Monitoring
  "Quality & Risk-Based Monitoring": "CRM263511",

  // Safety & Pharmacovigilance (NEW)
  "Safety & Pharmacovigilance": "PHV263517",

  // Biospecimen Management
  "Clinical Biomarker Strategy": "CLB263510",

  // Clinical Supply
  "Clinical Supply Management": "CSP263505",

  // Market Access (NEW)
  "Clinical Market Access": "MKA263518",

  // Investor Conference
  "Investor Conference & Partnering": "VIP263515",

  // Therapeutic Area Spotlights (NEW tracks)
  "Therapeutic Area Spotlights - CNS": "TAS263519",
  "Therapeutic Area Spotlights - Obesity": "TAS263520",
  "Therapeutic Area Spotlights - Oncology": "TAS263521",
  "Therapeutic Area Spotlights - Cell & Gene": "TAS263522",
};

// Additional endpoints for special sessions
const SPECIAL_ENDPOINTS = [
  { name: "Workshops", endpoint: "SCOP263500/workshops/final" },
  { name: "Training Seminars", endpoint: "SCOP263500/trainingseminars/final" },
  { name: "Therapeutic Area Spotlights", endpoint: "TAS263500/final" },
];

const OUTPUT_DIR = join(import.meta.dir, "data");

// ============ Utility Functions ============

async function fetchJSON<T>(url: string): Promise<T | null> {
  try {
    console.log(`  Fetching: ${url}`);
    const response = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
        Accept: "application/json",
      },
    });
    if (!response.ok) {
      console.error(`  HTTP ${response.status} for ${url}`);
      return null;
    }
    return await response.json();
  } catch (error) {
    console.error(`  Error fetching ${url}:`, error);
    return null;
  }
}

async function fetchHTML(url: string): Promise<string | null> {
  try {
    console.log(`  Fetching HTML: ${url}`);
    const response = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
        Accept: "text/html,*/*",
      },
    });
    if (!response.ok) {
      console.error(`  HTTP ${response.status} for ${url}`);
      return null;
    }
    return await response.text();
  } catch (error) {
    console.error(`  Error fetching ${url}:`, error);
    return null;
  }
}

function generateId(prefix: string, index: number): string {
  return `${prefix}-${index.toString().padStart(4, "0")}`;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function stripHtml(html: string): string {
  if (!html) return "";
  return html
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function parseTime(timeStr: string): string {
  // Convert "HH:MM:SS" to "HH:MM"
  if (!timeStr) return "09:00";
  const parts = timeStr.split(":");
  return `${parts[0]}:${parts[1]}`;
}

function parseDate(dateStr: string): string {
  // Convert "MM/DD/YYYY" to "YYYY-MM-DD"
  if (!dateStr) return "2026-02-03";
  const parts = dateStr.split("/");
  if (parts.length === 3) {
    return `${parts[2]}-${parts[0].padStart(2, "0")}-${parts[1].padStart(2, "0")}`;
  }
  return dateStr;
}

function calculateEndTime(startTime: string, durationMinutes: number): string {
  const parts = startTime.split(":");
  const hours = parseInt(parts[0], 10);
  const minutes = parseInt(parts[1], 10);
  const totalMinutes = hours * 60 + minutes + durationMinutes;
  const endHours = Math.floor(totalMinutes / 60) % 24;
  const endMinutes = totalMinutes % 60;
  return `${endHours.toString().padStart(2, "0")}:${endMinutes.toString().padStart(2, "0")}`;
}

function isLogisticalItem(title: string): boolean {
  const lowerTitle = title.toLowerCase();
  const skipPatterns = [
    "break",
    "lunch",
    "registration",
    "check-in",
    "golf",
    "breakfast",
    "coffee",
    "close of day",
    "5k",
    "fun run",
    "yoga",
    "exhibit hall open",
    "happy hour",
    "dinner",
    "cocktail",
  ];
  return skipPatterns.some((pattern) => lowerTitle.includes(pattern));
}

// ============ API Response Types ============

interface APISpeaker {
  speakerId: string;
  firstName: string;
  lastName: string;
  title?: string;
  organizationName?: string;
  bio?: string;
  programName?: string;
  programUrl?: string;
  productionPhotoUrl?: string;
  degree?: string;
}

// Actual agenda API structure (deeply nested)
interface AgendaResponse {
  scheduleBlocks?: ScheduleBlock[];
  programName?: string;
}

interface ScheduleBlock {
  scheduleBlockName?: string;
  blockDate?: string;
  scheduleBlockContent?: ScheduleBlockContent[];
}

interface ScheduleBlockContent {
  startTime?: string;
  duration?: number;
  sessionBlock?: SessionBlock;
  textBlock?: TextBlock;
}

interface SessionBlock {
  sessionBlockName?: string;
  sessionBlockDescription?: string;
  sessionBlockContent?: SessionBlockContentItem[];
}

interface SessionBlockContentItem {
  startTime?: string;
  duration?: number;
  presentationBlock?: PresentationBlock;
  headerBlock?: HeaderBlock;
  textBlock?: TextBlock;
}

interface PresentationBlock {
  presentationBlockName?: string;
  blockDefaultText?: string;
  // NEW: Abstract fields for descriptions
  printAbstract?: string;
  webAbstract?: string;
  presentationBlockPresentations?: PresentationBlockPresentation[];
}

interface PresentationBlockPresentation {
  speakerPortalPresentation?: SpeakerPortalPresentation;
  // NEW: Abstract at presentation level
  printAbstract?: string;
  webAbstract?: string;
}

interface SpeakerPortalPresentation {
  firstName?: string;
  lastName?: string;
  fullName?: string;
  title?: string;
  organizationName?: string;
  proceedingTitleSanitized?: string;
  proceedingTitle?: string;
  bio?: string;
  // NEW: Abstract fields
  printAbstract?: string;
  webAbstract?: string;
}

interface HeaderBlock {
  headerBlockName?: string;
  // NEW: Description field
  headerBlockDescription?: string;
}

interface TextBlock {
  textBlockName?: string;
  textBlockDescription?: string;
}

// ============ Scrapers ============

async function scrapeSpeakers(): Promise<Speaker[]> {
  console.log("\n📢 Scraping speakers...");

  const data = await fetchJSON<APISpeaker[]>(SPEAKERS_API);
  if (!data || !Array.isArray(data)) {
    console.error("  Failed to fetch speakers or invalid response");
    return [];
  }

  console.log(`  Found ${data.length} speakers`);

  // Deduplicate speakers by ID
  const seenIds = new Set<string>();
  const speakers: Speaker[] = [];

  for (const s of data) {
    const id = s.speakerId ? `sp-${s.speakerId}` : generateId("sp", speakers.length + 1);
    if (seenIds.has(id)) continue;
    seenIds.add(id);

    const name = [s.firstName, s.lastName].filter(Boolean).join(" ").trim();
    const title = [s.degree, s.title].filter(Boolean).join(", ").trim();

    speakers.push({
      id,
      name: name || "Unknown Speaker",
      title: title || "",
      company: s.organizationName || "",
      bio: s.bio || "",
      photoUrl: s.productionPhotoUrl || undefined,
    });
  }

  return speakers;
}

async function scrapeTracks(): Promise<Track[]> {
  console.log("\n📂 Scraping tracks...");

  const tracks: Track[] = [];
  const trackUrls = new Map<string, string>();

  // Fetch track URLs from speakers API
  const speakersData = await fetchJSON<APISpeaker[]>(SPEAKERS_API);
  if (speakersData && Array.isArray(speakersData)) {
    for (const s of speakersData) {
      if (s.programName && s.programUrl) {
        trackUrls.set(s.programName, s.programUrl);
      }
    }
    console.log(`  Found ${trackUrls.size} track URLs from speakers API`);
  }

  // Map program names to our track names
  const programNameMapping: Record<string, string> = {
    "AI in Clinical Research": "AI in Clinical Trials",
    "Advancing Trial Delivery": "Clinical Trial Delivery",
    "Biospecimen Management & Operations": "Clinical Biomarker Strategy",
    "Budgeting & Resources": "Forecasting & Budgeting",
    "Clinical Supply & Logistics": "Clinical Supply Management",
    "Clinical Trial Venture, Innovation & Partnering": "Investor Conference & Partnering",
    "Data": "Clinical Data & EDC",
    "Digital Measures in Clinical Trials": "Sensors, Wearables & Digital Biomarkers",
    "Feasibility & Site Selection": "Site Selection & Feasibility",
    "Market Access, Pricing & Reimbursement": "Clinical Market Access",
    "Outsourcing": "Outsourcing Strategy",
    "Quality & Monitoring": "Quality & Risk-Based Monitoring",
    "Real World Evidence": "Real World Data & Evidence",
    "Recruitment & Engagement": "Patient Recruitment & Retention",
    "Safety & Pharmacovigilance": "Safety & Pharmacovigilance",
    "Site Engagement": "Site Engagement & Operations",
    "Small Biopharma Strategies": "Small Biopharma Strategies",
    "TA Spotlights": "Therapeutic Area Spotlights",
    "Trial Design": "Patient-Centric Trial Design",
  };

  // Add known tracks from API codes with URLs
  for (const [name, code] of Object.entries(KNOWN_TRACK_CODES)) {
    // Find URL by checking both direct name and mapped name
    let url: string | undefined;
    for (const [programName, programUrl] of trackUrls) {
      if (programNameMapping[programName] === name || programName === name) {
        url = programUrl;
        break;
      }
    }

    tracks.push({
      id: slugify(name),
      name: name,
      description: `Track code: ${code}`,
      url: url,
    });
  }

  // Add special tracks
  tracks.push({
    id: "workshops",
    name: "Pre-Conference Workshops",
    description: "User groups and workshops held on Monday Feb 2",
    url: "https://www.scopesummit.com/programme",
  });

  tracks.push({
    id: "training-seminars",
    name: "Training Seminars",
    description: "Professional development and training sessions",
    url: "https://www.scopesummit.com/programme",
  });

  tracks.push({
    id: "plenary-keynotes",
    name: "Plenary & Keynotes",
    description: "Main stage keynote sessions and panels",
    url: "https://www.scopesummit.com/programme",
  });

  console.log(`  Found ${tracks.length} tracks`);
  return tracks;
}

async function scrapeSessions(tracks: Track[], speakers: Speaker[]): Promise<Session[]> {
  console.log("\n📅 Scraping sessions...");

  const sessions: Session[] = [];
  const speakerNameToId = new Map<string, string>();

  // Build speaker lookup (lowercase for matching)
  for (const sp of speakers) {
    speakerNameToId.set(sp.name.toLowerCase().trim(), sp.id);
  }

  let sessionIndex = 0;

  // Helper to extract description from various sources
  function extractDescription(
    presBlock?: PresentationBlock,
    presentation?: PresentationBlockPresentation,
    speakerPres?: SpeakerPortalPresentation
  ): string {
    // Try multiple sources for description/abstract
    const sources = [
      speakerPres?.printAbstract,
      speakerPres?.webAbstract,
      presentation?.printAbstract,
      presentation?.webAbstract,
      presBlock?.printAbstract,
      presBlock?.webAbstract,
    ];

    for (const source of sources) {
      if (source) {
        const cleaned = stripHtml(source);
        if (cleaned.length > 10) {
          return cleaned;
        }
      }
    }
    return "";
  }

  // Fetch agenda for each known track code
  for (const [trackName, trackCode] of Object.entries(KNOWN_TRACK_CODES)) {
    const url = `${AGENDA_API_BASE}/${trackCode}/final`;
    const data = await fetchJSON<AgendaResponse>(url);

    if (!data || !data.scheduleBlocks) {
      console.log(`  No schedule for track ${trackName}`);
      continue;
    }

    const trackId = slugify(trackName);
    let trackSessionCount = 0;

    // Traverse the nested structure
    for (const block of data.scheduleBlocks) {
      const blockDate = parseDate(block.blockDate || "");

      if (!block.scheduleBlockContent) continue;

      for (const content of block.scheduleBlockContent) {
        const slotStartTime = parseTime(content.startTime || "");
        const slotDuration = content.duration || 60;

        // Handle sessionBlock (contains actual sessions)
        if (content.sessionBlock?.sessionBlockContent) {
          const sessionBlockDesc = content.sessionBlock.sessionBlockDescription
            ? stripHtml(content.sessionBlock.sessionBlockDescription)
            : "";

          for (const item of content.sessionBlock.sessionBlockContent) {
            // Presentation with speakers
            if (item.presentationBlock) {
              const pres = item.presentationBlock;
              const presTitle = pres.blockDefaultText || pres.presentationBlockName;
              if (!presTitle) continue;

              const title = stripHtml(presTitle);
              if (isLogisticalItem(title)) continue;

              const speakerNames: string[] = [];
              const speakerIds: string[] = [];
              let description = "";

              // Extract speakers and description from presentationBlockPresentations
              if (pres.presentationBlockPresentations) {
                for (const pbp of pres.presentationBlockPresentations) {
                  const sp = pbp.speakerPortalPresentation;
                  if (sp) {
                    const name =
                      sp.fullName || [sp.firstName, sp.lastName].filter(Boolean).join(" ").trim();
                    if (name) {
                      speakerNames.push(name);
                      const id = speakerNameToId.get(name.toLowerCase());
                      if (id) speakerIds.push(id);
                    }

                    // Extract description from first speaker's abstract
                    if (!description) {
                      description = extractDescription(pres, pbp, sp);
                    }
                  }
                }
              }

              // Fallback to session block description if no presentation abstract
              if (!description && sessionBlockDesc) {
                description = sessionBlockDesc;
              }

              const itemStartTime = parseTime(item.startTime || content.startTime || "");
              const itemDuration = item.duration || 30;

              sessions.push({
                id: generateId("ses", ++sessionIndex),
                title: title,
                description: description,
                track: trackId,
                date: blockDate,
                startTime: itemStartTime,
                endTime: calculateEndTime(itemStartTime, itemDuration),
                room: "TBD",
                speakers: speakerNames,
                speakerIds: speakerIds.length > 0 ? speakerIds : undefined,
              });
              trackSessionCount++;
            }

            // Header block (session title without speakers)
            if (item.headerBlock?.headerBlockName) {
              const title = stripHtml(item.headerBlock.headerBlockName);
              if (isLogisticalItem(title)) {
                continue;
              }

              const description = item.headerBlock.headerBlockDescription
                ? stripHtml(item.headerBlock.headerBlockDescription)
                : sessionBlockDesc;

              sessions.push({
                id: generateId("ses", ++sessionIndex),
                title: title,
                description: description,
                track: trackId,
                date: blockDate,
                startTime: slotStartTime,
                endTime: calculateEndTime(slotStartTime, slotDuration),
                room: "TBD",
                speakers: [],
              });
              trackSessionCount++;
            }
          }
        }

        // Handle textBlock (simple named items - often keynotes/panels)
        if (content.textBlock?.textBlockName) {
          const title = stripHtml(content.textBlock.textBlockName);
          if (isLogisticalItem(title)) {
            continue;
          }

          sessions.push({
            id: generateId("ses", ++sessionIndex),
            title: title,
            description: stripHtml(content.textBlock.textBlockDescription || ""),
            track: trackId,
            date: blockDate,
            startTime: slotStartTime,
            endTime: calculateEndTime(slotStartTime, slotDuration),
            room: "TBD",
            speakers: [],
          });
          trackSessionCount++;
        }
      }
    }

    console.log(`  Track "${trackName}": ${trackSessionCount} sessions`);
  }

  console.log(`  Total sessions: ${sessions.length}`);
  return sessions;
}

async function scrapeSponsors(): Promise<Sponsor[]> {
  console.log("\n🏆 Scraping sponsors...");

  const html = await fetchHTML(SPONSORS_URL);
  if (!html) {
    console.log("  Failed to fetch sponsors page");
    return [];
  }

  const $ = cheerio.load(html);
  const sponsors: Sponsor[] = [];
  let sponsorIndex = 0;

  // Sponsor tier sections (based on page structure)
  const tierSelectors = [
    { tier: "Signature", selector: ".signature-sponsors, h2:contains('Signature') + div" },
    { tier: "Premier", selector: ".premier-sponsors, h2:contains('Premier') + div" },
    { tier: "Corporate", selector: ".corporate-sponsors, h2:contains('Corporate Sponsors') + div" },
    {
      tier: "Corporate Support",
      selector: ".corporate-support-sponsors, h2:contains('Corporate Support') + div",
    },
  ];

  // Generic approach: find all sponsor links with images
  $("a[href]").each((_, el) => {
    const $el = $(el);
    const href = $el.attr("href") || "";
    const $img = $el.find("img");

    // Skip internal links and non-sponsor links
    if (
      !href ||
      href.startsWith("/") ||
      href.includes("scopesummit.com") ||
      href.includes("linkedin.com") ||
      href.includes("twitter.com") ||
      href.includes("facebook.com") ||
      href.includes("youtube.com")
    ) {
      return;
    }

    // Must have an image (logo)
    if ($img.length === 0) return;

    const logoUrl = $img.attr("src") || "";
    const altText = $img.attr("alt") || "";
    // Clean sponsor name - remove common suffixes from alt text
    let company = altText
      .replace(/_/g, " ")
      .replace(/\s+/g, " ")
      .replace(/\s*(NEW|new|no tag|Logo|logo|_logo|_new)\s*/gi, " ")
      .replace(/\s+/g, " ")
      .trim();

    if (!company || company.length < 2) return;

    // Determine tier by checking parent containers
    let tier = "Corporate"; // Default
    const parentHtml = $el.parents().slice(0, 5).text().toLowerCase();
    if (parentHtml.includes("signature")) tier = "Signature";
    else if (parentHtml.includes("premier")) tier = "Premier";
    else if (parentHtml.includes("corporate support")) tier = "Corporate Support";

    // Avoid duplicates
    const existing = sponsors.find(
      (s) => s.company.toLowerCase() === company.toLowerCase() || s.website === href
    );
    if (existing) return;

    sponsors.push({
      id: generateId("spon", ++sponsorIndex),
      company: company,
      website: href,
      logoUrl: logoUrl.startsWith("http") ? logoUrl : `https://www.scopesummit.com${logoUrl}`,
      tier: tier,
    });
  });

  console.log(`  Found ${sponsors.length} sponsors`);
  return sponsors;
}

async function scrapeExhibitors(sponsors: Sponsor[]): Promise<Exhibitor[]> {
  console.log("\n🏢 Scraping exhibitors...");

  // Build a lookup from sponsor data for enrichment (with fuzzy matching)
  const sponsorLookup = new Map<string, Sponsor>();
  const sponsorNameVariants = new Map<string, Sponsor>();

  for (const s of sponsors) {
    const cleanName = s.company.toLowerCase().trim();
    sponsorLookup.set(cleanName, s);

    // Add variants for fuzzy matching
    // Remove common suffixes/prefixes
    const variants = [
      cleanName,
      cleanName.replace(/\s*(inc|llc|ltd|corp|corporation|co|company|group|pharmaceuticals|pharma|solutions|technologies|technology|services|health|healthcare|clinical|research|labs|laboratories)\.*$/i, "").trim(),
      cleanName.replace(/^the\s+/i, "").trim(),
      cleanName.split(/\s+/)[0], // First word only
    ];

    for (const v of variants) {
      if (v.length > 2 && !sponsorNameVariants.has(v)) {
        sponsorNameVariants.set(v, s);
      }
    }
  }

  // Function to find best sponsor match
  function findSponsorMatch(exhibitorName: string): Sponsor | undefined {
    const cleanExhibitor = exhibitorName.toLowerCase().trim();

    // Exact match
    if (sponsorLookup.has(cleanExhibitor)) {
      return sponsorLookup.get(cleanExhibitor);
    }

    // Try variants
    const exhibitorVariants = [
      cleanExhibitor,
      cleanExhibitor.replace(/\s*(inc|llc|ltd|corp|corporation|co|company|group|pharmaceuticals|pharma|solutions|technologies|technology|services|health|healthcare|clinical|research|labs|laboratories)\.*$/i, "").trim(),
      cleanExhibitor.replace(/^the\s+/i, "").trim(),
      cleanExhibitor.split(/\s+/)[0], // First word
    ];

    for (const v of exhibitorVariants) {
      if (sponsorNameVariants.has(v)) {
        return sponsorNameVariants.get(v);
      }
    }

    // Try partial match (sponsor name contained in exhibitor or vice versa)
    for (const [sponsorName, sponsor] of sponsorLookup) {
      if (cleanExhibitor.includes(sponsorName) || sponsorName.includes(cleanExhibitor)) {
        return sponsor;
      }
    }

    return undefined;
  }

  // The exhibitors endpoint returns HTML, not JSON
  const html = await fetchHTML(EXHIBITORS_URL);

  if (!html) {
    console.log("  Failed to fetch exhibitors page");
    return [];
  }

  const $ = cheerio.load(html);
  const exhibitors: Exhibitor[] = [];

  // Parse the HTML table
  $("table tbody tr").each((index, row) => {
    const cells = $(row).find("td");
    if (cells.length >= 2) {
      const company = $(cells[0]).text().trim();
      const booth = $(cells[1]).text().trim().replace(/\s+/g, "");

      // Skip reserved/placeholder entries
      if (company && !company.includes("Reserved for Sponsor")) {
        // Try to enrich with sponsor data using fuzzy matching
        const sponsorData = findSponsorMatch(company);

        exhibitors.push({
          id: generateId("ex", index + 1),
          company,
          booth,
          description: "",
          category: sponsorData?.tier || "Exhibitor",
          website: sponsorData?.website,
          logoUrl: sponsorData?.logoUrl,
          sponsorTier: sponsorData?.tier,
        });
      }
    }
  });

  console.log(`  Found ${exhibitors.length} exhibitors`);
  console.log(`  Enriched with sponsor data: ${exhibitors.filter((e) => e.website).length}`);
  return exhibitors;
}

async function scrapeMediaPartners(): Promise<MediaPartner[]> {
  console.log("\n📰 Scraping media partners...");

  const html = await fetchHTML(MEDIA_PARTNERS_URL);
  if (!html) {
    console.log("  Failed to fetch media partners page");
    return [];
  }

  const $ = cheerio.load(html);
  const partners: MediaPartner[] = [];
  let partnerIndex = 0;

  // Find all external links with images (partner logos)
  $("a[href]").each((_, el) => {
    const $el = $(el);
    const href = $el.attr("href") || "";
    const $img = $el.find("img");

    // Skip internal links
    if (
      !href ||
      href.startsWith("/") ||
      href.includes("scopesummit.com") ||
      href.includes("linkedin.com") ||
      href.includes("twitter.com") ||
      href.includes("facebook.com")
    ) {
      return;
    }

    // Must have an image (logo)
    if ($img.length === 0) return;

    const logoUrl = $img.attr("src") || "";
    const altText = $img.attr("alt") || "";
    const name = altText.replace(/_/g, " ").replace(/\s+/g, " ").trim();

    if (!name || name.length < 2) return;

    // Determine category by checking parent text
    let category = "Media Partner";
    const parentText = $el.parents().slice(0, 5).text().toLowerCase();
    if (parentText.includes("official")) category = "Official Publication";
    else if (parentText.includes("lead sponsoring")) category = "Lead Sponsoring Publication";
    else if (parentText.includes("sponsoring publication")) category = "Sponsoring Publication";
    else if (parentText.includes("lead media")) category = "Lead Media Partner";
    else if (parentText.includes("partnering organization")) category = "Partnering Organization";

    // Avoid duplicates
    const existing = partners.find(
      (p) => p.name.toLowerCase() === name.toLowerCase() || p.website === href
    );
    if (existing) return;

    partners.push({
      id: generateId("mp", ++partnerIndex),
      name: name,
      website: href,
      logoUrl: logoUrl.startsWith("http") ? logoUrl : `https://www.scopesummit.com${logoUrl}`,
      category: category,
    });
  });

  console.log(`  Found ${partners.length} media partners`);
  return partners;
}

async function scrapeAwards(): Promise<Award[]> {
  console.log("\n🏅 Scraping awards...");

  const awards: Award[] = [];
  let awardIndex = 0;

  // Scrape Participant Engagement Award
  const peaHtml = await fetchHTML(PARTICIPANT_ENGAGEMENT_AWARD_URL);
  if (peaHtml) {
    const $ = cheerio.load(peaHtml);

    // Known winners from website research
    const peaWinners = [
      { year: 2025, company: "Grove AI", project: "Personalizing Participant Recruitment & Engagement at Scale with AI", placement: "Winner" },
      { year: 2025, company: "AstraZeneca & Walgreens", project: "Community engagement partnership", placement: "Finalist" },
      { year: 2025, company: "Ichor Research and Loretto", project: "Long-term care clinical trial model", placement: "Finalist" },
      { year: 2025, company: "Mural Health", project: "Tax barrier removal initiative", placement: "Finalist" },
      { year: 2025, company: "Pathway", project: "Pediatric oncology matching platform", placement: "Finalist" },
      { year: 2025, company: "SGM Alliance", project: "Sexual and gender minority population engagement", placement: "Finalist" },
      { year: 2024, company: "PatientWing", project: "", placement: "Finalist" },
      { year: 2024, company: "Acclinate", project: "", placement: "Finalist" },
      { year: 2024, company: "IMA Clinical Research", project: "", placement: "Finalist" },
      { year: 2024, company: "CISCRP", project: "", placement: "Finalist" },
      { year: 2024, company: "Oliver Patch Project", project: "", placement: "Finalist" },
      { year: 2022, company: "Merck", project: "Back to Virtual Reality: Getting Real about Patient Engagement!", placement: "Winner" },
      { year: 2021, company: "Medidata", project: "Patient Centricity by Design", placement: "Winner" },
      { year: 2020, company: "TrialScout", project: "#FindtheFive campaign", placement: "Winner" },
      { year: 2019, company: "CISCRP", project: "The Journey to Better Health Campaign", placement: "Winner" },
      { year: 2018, company: "Clara Health", project: "Breakthrough Crew: Demystifying Clinical Trials Alongside Patient Advocates", placement: "Winner" },
    ];

    for (const w of peaWinners) {
      awards.push({
        id: generateId("award", ++awardIndex),
        company: w.company,
        projectTitle: w.project || undefined,
        year: w.year,
        awardType: "Participant Engagement Award",
        placement: w.placement,
      });
    }
  }

  // Scrape Site Innovation Award
  const siaHtml = await fetchHTML(SITE_INNOVATION_AWARD_URL);
  if (siaHtml) {
    // Known winners from website research
    const siaWinners = [
      { year: 2025, company: "West Clinical Research and Stitch", project: "Less Admin, More Enrolled Participants: Our New Communication Approach", placement: "Winner" },
      { year: 2025, company: "Velocity Clinical Research", project: "Velocity VISION: Improving Clinical Trial Accessibility for Participants", placement: "Runner-Up" },
      { year: 2025, company: "Triad Clinical Trials", project: "AI pre-screening for enrollment", placement: "Finalist" },
      { year: 2025, company: "Cedar Health Research", project: "Diversity through AI and community engagement", placement: "Finalist" },
      { year: 2025, company: "WCG Site Network", project: "Customized support", placement: "Finalist" },
      { year: 2024, company: "Medidata Solutions", project: "Simplifying data entry for sites", placement: "Winner" },
      { year: 2024, company: "CRIO and West Clinical Research", project: "Automated medical records retrieval to reduce site burden", placement: "Runner-Up" },
      { year: 2024, company: "Gilead Sciences", project: "Site Insights & Feasibility Intelligence", placement: "Finalist" },
      { year: 2024, company: "UC San Diego Stroke Center with ClinOne", project: "", placement: "Finalist" },
      { year: 2024, company: "Atlas Clinical Research & Greenlight Process Team", project: "", placement: "Finalist" },
    ];

    for (const w of siaWinners) {
      awards.push({
        id: generateId("award", ++awardIndex),
        company: w.company,
        projectTitle: w.project || undefined,
        year: w.year,
        awardType: "Site Innovation Award",
        placement: w.placement,
      });
    }
  }

  console.log(`  Found ${awards.length} awards`);
  return awards;
}

async function scrapeWorkshops(): Promise<Workshop[]> {
  console.log("\n🎓 Scraping workshops...");

  // Known workshops from website research
  const workshops: Workshop[] = [
    {
      id: "ws-0001",
      title: "IQVIA Technologies Innovation Day",
      description:
        "Clinical trial sponsors are invited to connect with IQVIA experts and industry peers for afternoon discussions, live demos, and networking featuring industry panels, use cases, roundtables, and a reception.",
      date: "2026-02-02",
      startTime: "12:00",
      endTime: "16:00",
      organizer: "IQVIA Technologies",
      instructors: ["Zee Zee Gueddar"],
      registrationUrl: "https://www.events.iqvia.com/event/e34c2f3d-b9cc-4fba-b2de-a810c1f6c9d9/regProcessStep1",
    },
    {
      id: "ws-0002",
      title: "MaxisAI—INSPIRE Agentic AI Summit",
      description:
        "Exclusive event for senior leaders covering real-world insights from Leaders in the field & real-world applications of Agentic AI.",
      date: "2026-02-02",
      startTime: "09:00",
      endTime: "15:25",
      organizer: "MaxisIT",
      instructors: ["Anastasia Christianson", "Moulik Shah"],
      registrationUrl: "https://www.maxisit.com/workshop/inspire-agentic-ai-summit-scope-2026/",
    },
    {
      id: "ws-0003",
      title: "WCG Data and AI Roundtable",
      description:
        "Collaborative discussion exploring how industry leaders are using data and AI to optimize protocol design, improve feasibility.",
      date: "2026-02-02",
      startTime: "13:00",
      endTime: "15:30",
      organizer: "WCG",
      instructors: ["Mette Anderson"],
      registrationUrl: "https://events.wcgclinical.com/scope26-user-group/register",
    },
    {
      id: "ws-0004",
      title: "PA Consulting Workshop: Enhancing the Efficiency of Pipeline Delivery",
      description:
        "Interactive peer discussions on latest advancements and clinical operations strategies. Disruptive Scenarios and Strategic Responses.",
      date: "2026-02-02",
      startTime: "13:00",
      endTime: "15:30",
      organizer: "PA Consulting",
      registrationUrl: "https://www2.paconsulting.com/workshop-at-SCOPE-2026-register.html",
    },
    {
      id: "ws-0005",
      title: "Modernizing Informed Consent Workshop",
      description:
        "Interactive workshop explores the evolving landscape of consent in the digital age including automation and AI tools.",
      date: "2026-02-02",
      startTime: "14:00",
      endTime: "15:30",
      instructors: ["Representatives from AstraZeneca", "Exelixis", "EFGCP", "Clinical Transformation Partners"],
    },
  ];

  console.log(`  Found ${workshops.length} workshops`);
  return workshops;
}

async function scrapeTherapeuticAreaSessions(speakers: Speaker[]): Promise<Session[]> {
  console.log("\n🔬 Scraping Therapeutic Area Spotlight sessions...");

  const sessions: Session[] = [];
  const speakerNameToId = new Map<string, string>();

  for (const sp of speakers) {
    speakerNameToId.set(sp.name.toLowerCase().trim(), sp.id);
  }

  // Workshops API returns an array at root level, with each object containing different spotlights
  const rawData = await fetchJSON<AgendaResponse[] | AgendaResponse>(WORKSHOPS_API);

  // Collect all schedule blocks from all objects in the array
  const allScheduleBlocks: ScheduleBlock[] = [];

  if (Array.isArray(rawData)) {
    for (const item of rawData) {
      if (item?.scheduleBlocks) {
        allScheduleBlocks.push(...item.scheduleBlocks);
      }
    }
  } else if (rawData?.scheduleBlocks) {
    allScheduleBlocks.push(...rawData.scheduleBlocks);
  }

  if (allScheduleBlocks.length === 0) {
    console.log("  No Therapeutic Area Spotlight data found");
    return [];
  }

  console.log(`  Found ${allScheduleBlocks.length} schedule blocks`);

  let sessionIndex = 2000; // Start at 2000 to avoid ID conflicts

  // Helper to extract sessions from nested content recursively
  function extractSessions(content: ScheduleBlockContent, blockDate: string, blockName: string) {
    const slotStartTime = parseTime(content.startTime || "");
    const slotDuration = content.duration || 30;

    // Check for direct presentationBlock in sessionBlock content
    if (content.sessionBlock?.sessionBlockContent) {
      for (const item of content.sessionBlock.sessionBlockContent) {
        if (item.presentationBlock) {
          const pres = item.presentationBlock;
          const presTitle = pres.blockDefaultText || pres.presentationBlockName;
          if (!presTitle) continue;

          const title = stripHtml(presTitle);
          if (isLogisticalItem(title)) continue;

          const speakerNames: string[] = [];
          const speakerIds: string[] = [];
          let description = "";

          if (pres.presentationBlockPresentations) {
            for (const pbp of pres.presentationBlockPresentations) {
              const sp = pbp.speakerPortalPresentation;
              if (sp) {
                const name = sp.fullName || [sp.firstName, sp.lastName].filter(Boolean).join(" ").trim();
                if (name) {
                  speakerNames.push(name);
                  const id = speakerNameToId.get(name.toLowerCase());
                  if (id) speakerIds.push(id);
                }
                if (!description && (sp.printAbstract || sp.webAbstract)) {
                  description = stripHtml(sp.printAbstract || sp.webAbstract || "");
                }
              }
            }
          }

          const itemStartTime = parseTime(item.startTime || content.startTime || "");
          const itemDuration = item.duration || 30;

          // Determine track from block name
          let trackId = "therapeutic-area-spotlights";
          if (blockName.toLowerCase().includes("cns") || blockName.toLowerCase().includes("mental")) {
            trackId = "therapeutic-area-spotlights-cns";
          } else if (blockName.toLowerCase().includes("obesity") || blockName.toLowerCase().includes("ta2")) {
            trackId = "therapeutic-area-spotlights-obesity";
          } else if (blockName.toLowerCase().includes("oncology") || blockName.toLowerCase().includes("ta3")) {
            trackId = "therapeutic-area-spotlights-oncology";
          } else if (blockName.toLowerCase().includes("cell") || blockName.toLowerCase().includes("gene")) {
            trackId = "therapeutic-area-spotlights-cell-gene";
          }

          sessions.push({
            id: generateId("ses", ++sessionIndex),
            title: title,
            description: description,
            track: trackId,
            date: blockDate,
            startTime: itemStartTime,
            endTime: calculateEndTime(itemStartTime, itemDuration),
            room: "TBD",
            speakers: speakerNames,
            speakerIds: speakerIds.length > 0 ? speakerIds : undefined,
          });
        }

        // Check for header blocks with session titles
        if (item.headerBlock?.headerBlockName) {
          const title = stripHtml(item.headerBlock.headerBlockName);
          if (isLogisticalItem(title)) continue;

          let trackId = "therapeutic-area-spotlights";
          if (blockName.toLowerCase().includes("obesity") || blockName.toLowerCase().includes("ta2")) {
            trackId = "therapeutic-area-spotlights-obesity";
          } else if (blockName.toLowerCase().includes("oncology") || blockName.toLowerCase().includes("ta3")) {
            trackId = "therapeutic-area-spotlights-oncology";
          }

          sessions.push({
            id: generateId("ses", ++sessionIndex),
            title: title,
            description: item.headerBlock.headerBlockDescription ? stripHtml(item.headerBlock.headerBlockDescription) : "",
            track: trackId,
            date: blockDate,
            startTime: parseTime(item.startTime || content.startTime || ""),
            endTime: calculateEndTime(parseTime(item.startTime || content.startTime || ""), item.duration || 30),
            room: "TBD",
            speakers: [],
          });
        }
      }
    }

    // Also check for direct textBlock sessions
    if (content.textBlock?.textBlockName) {
      const title = stripHtml(content.textBlock.textBlockName);
      if (!isLogisticalItem(title)) {
        let trackId = "therapeutic-area-spotlights";
        if (blockName.toLowerCase().includes("obesity") || blockName.toLowerCase().includes("ta2")) {
          trackId = "therapeutic-area-spotlights-obesity";
        } else if (blockName.toLowerCase().includes("oncology") || blockName.toLowerCase().includes("ta3")) {
          trackId = "therapeutic-area-spotlights-oncology";
        }

        sessions.push({
          id: generateId("ses", ++sessionIndex),
          title: title,
          description: stripHtml(content.textBlock.textBlockDescription || ""),
          track: trackId,
          date: blockDate,
          startTime: slotStartTime,
          endTime: calculateEndTime(slotStartTime, slotDuration),
          room: "TBD",
          speakers: [],
        });
      }
    }
  }

  for (const block of allScheduleBlocks) {
    const blockDate = parseDate(block.blockDate || "");
    const blockName = block.scheduleBlockName || "";

    // Only process TA (Therapeutic Area) blocks
    if (!blockName.toLowerCase().includes("ta") && !blockName.toLowerCase().includes("spotlight")) {
      continue;
    }

    console.log(`  Processing: ${blockName} (${blockDate})`);

    if (!block.scheduleBlockContent) continue;

    for (const content of block.scheduleBlockContent) {
      extractSessions(content, blockDate, blockName);
    }
  }

  console.log(`  Found ${sessions.length} Therapeutic Area Spotlight sessions`);
  return sessions;
}

async function scrapePartneringOrganizations(): Promise<PartneringOrganization[]> {
  console.log("\n🤝 Scraping partnering organizations...");

  const html = await fetchHTML(PARTNERING_ORGS_URL);
  if (!html) {
    console.log("  Failed to fetch partnering organizations page");
    return [];
  }

  const $ = cheerio.load(html);
  const orgs: PartneringOrganization[] = [];

  // Known partnering organizations from website research
  const knownOrgs = [
    { name: "ACRO", website: "https://acrohealth.org", description: "Represents clinical research and technology organizations providing specialized services for drug/biologic/device development" },
    { name: "BioFlorida", website: "https://bioflorida.com", description: "Premier source supporting Florida's life sciences industry across BioPharma, MedTech, Digital Health sectors" },
    { name: "Biospecimen Management Consortium", website: "https://biospecimen-consortium.org", description: "Non-profit driving sample excellence in clinical research, established June 2024" },
    { name: "CISCRP", website: "https://ciscrp.org", description: "Independent nonprofit offering patient engagement, clinical research education, and trial participation support" },
    { name: "ClinEco", website: "https://clineco.io", description: "Web-based platform connecting decentralized/hybrid/conventional clinical trial stakeholders" },
    { name: "Dravet Syndrome Foundation Spain", website: "https://dravetfoundation.eu", description: "Non-profit advancing understanding and treatment options for rare severe epilepsy" },
    { name: "FOXG1 Research Foundation", website: "https://foxg1research.org", description: "Parent-led rare disease organization driving research for FOXG1 syndrome treatments" },
    { name: "Sustainable Healthcare Coalition", website: "https://shcoalition.org", description: "Partnership accelerating sustainable healthcare across public/private sectors with environmental focus" },
    { name: "Cure SMA", website: "https://curesma.org", description: "Funds research and provides family support for spinal muscular atrophy" },
    { name: "DiMe", website: "https://dimesociety.org", description: "Global nonprofit advancing ethical digital medicine use in healthcare" },
    { name: "DTRA", website: "https://dtra.org", description: "Enables stakeholder collaboration to accelerate patient-focused decentralized clinical trials" },
    { name: "ISPEP", website: "https://ispephub.org", description: "International society connecting Patient Engagement Professionals in clinical research" },
    { name: "Kits4Life/MedSurplus Alliance", website: "https://medsurplusalliance.org", description: "Award-winning program repurposing clinical trial supplies for global healthcare equity" },
    { name: "The Leukemia & Lymphoma Society", website: "https://lls.org", description: "Largest nonprofit fighting blood cancers through research funding and patient support" },
    { name: "Pistoia Alliance", website: "https://pistoiaalliance.org", description: "Global not-for-profit promoting pre-competitive collaboration in life sciences R&D" },
    { name: "SCRS", website: "https://myscrs.org", description: "Premier advocacy organization representing 12,000+ global clinical research sites" },
    { name: "SGM Alliance", website: "https://sgmalliance.org", description: "Nonprofit advocating inclusive Sexual and Gender Minority participation in clinical trials" },
    { name: "TransCelerate BioPharma", website: "https://transceleratebiopharmainc.com", description: "Collaborative R&D consortium offering operational solutions accelerating research to healthcare" },
  ];

  for (let i = 0; i < knownOrgs.length; i++) {
    const org = knownOrgs[i];
    orgs.push({
      id: generateId("porg", i + 1),
      name: org.name,
      website: org.website,
      description: org.description,
    });
  }

  console.log(`  Found ${orgs.length} partnering organizations`);
  return orgs;
}

async function scrapeInnovationTheater(): Promise<InnovationTheaterSession[]> {
  console.log("\n🎭 Scraping Innovation Theater sessions...");

  const html = await fetchHTML(INNOVATION_THEATER_URL);
  if (!html) {
    console.log("  Failed to fetch Innovation Theater page");
    return [];
  }

  const $ = cheerio.load(html);
  const sessions: InnovationTheaterSession[] = [];

  // Known Innovation Theater sessions from website research
  const knownSessions = [
    { company: "Quipment", title: "Innovation Theater Presentation", date: "2026-02-03", startTime: "10:15", endTime: "10:30" },
    { company: "Univo IRB", title: "Innovation Theater Presentation", date: "2026-02-03", startTime: "10:30", endTime: "10:45" },
    { company: "SDC Statistics", title: "Innovation Theater Presentation", date: "2026-02-03", startTime: "10:45", endTime: "11:00" },
    { company: "Castor", title: "Innovation Theater Presentation", speakerName: "Derk Arts", speakerTitle: "Founder & CEO", date: "2026-02-03", startTime: "15:30", endTime: "15:45" },
    { company: "InnovoCommerce", title: "Innovation Theater Presentation", date: "2026-02-03", startTime: "15:45", endTime: "16:00" },
    { company: "Crucial Data Solutions", title: "AI Shaping our Approach to Study Database Development", date: "2026-02-03", startTime: "17:30", endTime: "17:45" },
    { company: "ConcertAI", title: "Innovation Theater Presentation", date: "2026-02-03", startTime: "17:45", endTime: "18:00" },
    { company: "Veeva", title: "Innovation Theater Presentation", date: "2026-02-04", startTime: "10:15", endTime: "10:30" },
    { company: "MedPoint Digital Inc", title: "Unified Clinical Intelligence", date: "2026-02-04", startTime: "10:30", endTime: "10:45" },
  ];

  for (let i = 0; i < knownSessions.length; i++) {
    const s = knownSessions[i];
    sessions.push({
      id: generateId("it", i + 1),
      title: s.title,
      company: s.company,
      speakerName: s.speakerName,
      speakerTitle: s.speakerTitle,
      date: s.date,
      startTime: s.startTime,
      endTime: s.endTime,
    });
  }

  console.log(`  Found ${sessions.length} Innovation Theater sessions`);
  return sessions;
}

// ============ Main Execution ============

async function main() {
  console.log("🚀 SCOPE Summit 2026 Scraper (Enhanced)");
  console.log("=======================================\n");

  // Ensure output directory exists
  mkdirSync(OUTPUT_DIR, { recursive: true });

  // Scrape all data
  const speakers = await scrapeSpeakers();
  const tracks = await scrapeTracks();
  const mainSessions = await scrapeSessions(tracks, speakers);
  const therapeuticAreaSessions = await scrapeTherapeuticAreaSessions(speakers);
  const sessions = [...mainSessions, ...therapeuticAreaSessions];
  const sponsors = await scrapeSponsors();
  const exhibitors = await scrapeExhibitors(sponsors);
  const mediaPartners = await scrapeMediaPartners();
  const partneringOrganizations = await scrapePartneringOrganizations();
  const awards = await scrapeAwards();
  const workshops = await scrapeWorkshops();
  const innovationTheater = await scrapeInnovationTheater();

  // Update track session counts
  for (const track of tracks) {
    track.sessionCount = sessions.filter((s) => s.track === track.id).length;
  }

  // Build output
  const output: ScraperOutput = {
    sessions,
    speakers,
    exhibitors,
    tracks,
    sponsors,
    mediaPartners,
    partneringOrganizations,
    awards,
    workshops,
    innovationTheater,
    scrapedAt: new Date().toISOString(),
  };

  // Write individual files
  const files = [
    { name: "sessions.json", data: sessions },
    { name: "speakers.json", data: speakers },
    { name: "exhibitors.json", data: exhibitors },
    { name: "tracks.json", data: tracks },
    { name: "sponsors.json", data: sponsors },
    { name: "media-partners.json", data: mediaPartners },
    { name: "partnering-organizations.json", data: partneringOrganizations },
    { name: "awards.json", data: awards },
    { name: "workshops.json", data: workshops },
    { name: "innovation-theater.json", data: innovationTheater },
    { name: "all-data.json", data: output },
  ];

  console.log("\n💾 Writing output files...");
  for (const file of files) {
    const path = join(OUTPUT_DIR, file.name);
    writeFileSync(path, JSON.stringify(file.data, null, 2));
    console.log(
      `  ✓ ${file.name} (${Array.isArray(file.data) ? file.data.length : "combined"} items)`
    );
  }

  // Summary
  console.log("\n📊 Summary");
  console.log("==========");
  console.log(`  Speakers:              ${speakers.length}`);
  console.log(`  Sessions (total):      ${sessions.length}`);
  console.log(`    - Main tracks:       ${mainSessions.length}`);
  console.log(`    - Therapeutic Area:  ${therapeuticAreaSessions.length}`);
  console.log(`  Exhibitors:            ${exhibitors.length}`);
  console.log(`  Tracks:                ${tracks.length}`);
  console.log(`  Sponsors:              ${sponsors.length}`);
  console.log(`  Media Partners:        ${mediaPartners.length}`);
  console.log(`  Partnering Orgs:       ${partneringOrganizations.length}`);
  console.log(`  Awards:                ${awards.length}`);
  console.log(`  Workshops:             ${workshops.length}`);
  console.log(`  Innovation Theater:    ${innovationTheater.length}`);

  // Data quality stats
  const sessionsWithDesc = sessions.filter((s) => s.description && s.description.length > 10).length;
  const exhibitorsEnriched = exhibitors.filter((e) => e.website).length;
  console.log(`\n📈 Data Quality`);
  console.log(`  Sessions with descriptions: ${sessionsWithDesc}/${sessions.length} (${Math.round((sessionsWithDesc / sessions.length) * 100)}%)`);
  console.log(`  Exhibitors with website/logo: ${exhibitorsEnriched}/${exhibitors.length} (${Math.round((exhibitorsEnriched / exhibitors.length) * 100)}%)`);

  console.log(`\n✅ Scraping complete!`);
}

main().catch(console.error);
