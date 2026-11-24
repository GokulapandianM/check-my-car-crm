import type {
  Inspector,
  InspectorAccountStatus,
  InspectorActivityEntry,
  InspectorAvailability,
  InspectorCalendarDay,
  InspectorCertification,
  InspectorDocument,
  InspectorEarnings,
  InspectorJobHistoryEntry,
  InspectorPayout,
  InspectorReviews,
} from "@/types/inspector";

// Inspectors can be based in a city that doesn't yet offer bookings
// (Coimbatore, per the mega-prompt's explicit city list) — kept separate
// from Bookings' own CITIES list rather than widening that shared list
// for a reason specific to this page.
export const INSPECTOR_CITIES = ["Chennai"];

export const INSPECTOR_CERTIFICATIONS = ["ASE Level 1", "ASE Level 2", "BIS Certified", "NABL Accredited", "EV Specialist"];

// The original 8 hand-authored records from Phase B, unchanged — Bookings'
// assign/reassign flows have depended on these ids/names since Phase E.
const SEED_INSPECTORS: Inspector[] = [
  {
    id: "insp_1", name: "Rajan Pillai", initials: "RP", phone: "+91 98200 11223", email: "rajan.pillai@gmail.com",
    rating: 4.9, reviewCount: 214, city: "Mumbai", jobsToday: 3, distanceKm: 2.1,
    status: "available", accountStatus: "active", avatarColor: "#E8333A", joinedAt: "Mar 2022",
    jobsDone: 342, avgScore: 84, onTimeRate: 96, nextSlotTime: "2:00 PM",
    certifications: [
      { name: "ASE Level 2", issuingAuthority: "ASE International", issuedAt: "Jan 2021", expiresAt: "Jan 2026", expiresInDays: null },
      { name: "BIS Certified", issuingAuthority: "Bureau of Indian Standards", issuedAt: "Jun 2022", expiresAt: "Jun 2027", expiresInDays: null },
    ],
    profile: {
      dob: "14 Aug 1988", gender: "Male", address: "12, MG Road, Mumbai", experienceYears: 7,
      serviceRadiusKm: 15, hourlyRate: 450, zone: "Mumbai West", languages: ["Hindi", "English", "Marathi"],
      bankName: "HDFC Bank", accountMasked: "•••• 4821", ifsc: "HDFC0001234", upi: "rajan@upi",
    },
  },
  {
    id: "insp_2", name: "Vijay Kumar", initials: "VK", phone: "+91 98200 44556", email: "vijay.kumar@gmail.com",
    rating: 4.7, reviewCount: 156, city: "Delhi", jobsToday: 2, distanceKm: 4.3,
    status: "available", accountStatus: "active", avatarColor: "#2563EB", joinedAt: "Jul 2021",
    jobsDone: 278, avgScore: 79, onTimeRate: 91, nextSlotTime: "4:30 PM",
    certifications: [{ name: "ASE Level 1", issuingAuthority: "ASE International", issuedAt: "Mar 2020", expiresAt: "Mar 2025", expiresInDays: null }],
    profile: {
      dob: "22 Nov 1990", gender: "Male", address: "45, Connaught Place, Delhi", experienceYears: 5,
      serviceRadiusKm: 12, hourlyRate: 420, zone: "Delhi North", languages: ["Hindi", "English"],
      bankName: "ICICI Bank", accountMasked: "•••• 7734", ifsc: "ICIC0002211", upi: "vijay@upi",
    },
  },
  {
    id: "insp_3", name: "Sana Ali", initials: "SA", phone: "+91 98200 77889", email: "sana.ali@gmail.com",
    rating: 4.8, reviewCount: 189, city: "Bangalore", jobsToday: 2, distanceKm: 3.4,
    status: "busy", accountStatus: "active", avatarColor: "#7C3AED", joinedAt: "Feb 2022",
    jobsDone: 301, avgScore: 82, onTimeRate: 94, nextSlotTime: "11:00 AM",
    certifications: [
      { name: "BIS Certified", issuingAuthority: "Bureau of Indian Standards", issuedAt: "Feb 2022", expiresAt: "Feb 2027", expiresInDays: null },
      { name: "EV Specialist", issuingAuthority: "Check My Car Academy", issuedAt: "Sep 2023", expiresAt: "Sep 2025", expiresInDays: null },
    ],
    profile: {
      dob: "3 May 1992", gender: "Female", address: "78, Indiranagar, Bangalore", experienceYears: 6,
      serviceRadiusKm: 18, hourlyRate: 470, zone: "Bangalore East", languages: ["Kannada", "English", "Hindi"],
      bankName: "Axis Bank", accountMasked: "•••• 5590", ifsc: "UTIB0003344", upi: "sana@upi",
    },
  },
  {
    id: "insp_4", name: "Neha Rao", initials: "NR", phone: "+91 98200 33221", email: "neha.rao@gmail.com",
    rating: 4.6, reviewCount: 132, city: "Pune", jobsToday: 1, distanceKm: 5.0,
    status: "available", accountStatus: "active", avatarColor: "#D97706", joinedAt: "Oct 2022",
    jobsDone: 224, avgScore: 78, onTimeRate: 90, nextSlotTime: "1:15 PM",
    certifications: [{ name: "BIS Certified", issuingAuthority: "Bureau of Indian Standards", issuedAt: "Oct 2022", expiresAt: "Oct 2027", expiresInDays: null }],
    profile: {
      dob: "18 Feb 1993", gender: "Female", address: "23, Koregaon Park, Pune", experienceYears: 4,
      serviceRadiusKm: 14, hourlyRate: 400, zone: "Pune Central", languages: ["Marathi", "Hindi", "English"],
      bankName: "SBI", accountMasked: "•••• 2298", ifsc: "SBIN0004455", upi: "neha@upi",
    },
  },
  {
    id: "insp_5", name: "Arjun Mehta", initials: "AM", phone: "+91 98200 55667", email: "arjun.mehta@gmail.com",
    rating: 4.5, reviewCount: 98, city: "Chennai", jobsToday: 0, distanceKm: 6.2,
    status: "offline", accountStatus: "active", avatarColor: "#0E7490", joinedAt: "Jan 2023",
    jobsDone: 176, avgScore: 74, onTimeRate: 86, nextSlotTime: null,
    certifications: [{ name: "ASE Level 1", issuingAuthority: "ASE International", issuedAt: "Jan 2023", expiresAt: "Jan 2026", expiresInDays: null }],
    profile: {
      dob: "9 Sep 1991", gender: "Male", address: "56, T Nagar, Chennai", experienceYears: 3,
      serviceRadiusKm: 10, hourlyRate: 380, zone: "Chennai South", languages: ["Tamil", "English"],
      bankName: "HDFC Bank", accountMasked: "•••• 6612", ifsc: "HDFC0005566", upi: "arjun@upi",
    },
  },
  {
    id: "insp_6", name: "Kavita Desai", initials: "KD", phone: "+91 98200 88990", email: "kavita.desai@gmail.com",
    rating: 4.9, reviewCount: 167, city: "Hyderabad", jobsToday: 0, distanceKm: 1.8,
    status: "on_leave", accountStatus: "active", avatarColor: "#DB2777", joinedAt: "May 2021",
    jobsDone: 289, avgScore: 81, onTimeRate: 93, nextSlotTime: null,
    certifications: [{ name: "EV Specialist", issuingAuthority: "Check My Car Academy", issuedAt: "May 2023", expiresAt: "May 2025", expiresInDays: null }],
    profile: {
      dob: "27 Dec 1989", gender: "Female", address: "34, Banjara Hills, Hyderabad", experienceYears: 8,
      serviceRadiusKm: 16, hourlyRate: 460, zone: "Hyderabad West", languages: ["Telugu", "Hindi", "English"],
      bankName: "Kotak Mahindra Bank", accountMasked: "•••• 3387", ifsc: "KKBK0006677", upi: "kavita@upi",
    },
  },
  {
    id: "insp_7", name: "Suresh Nair", initials: "SN", phone: "+91 98200 22114", email: "suresh.nair@gmail.com",
    rating: 4.4, reviewCount: 74, city: "Mumbai", jobsToday: 3, distanceKm: 3.9,
    status: "busy", accountStatus: "active", avatarColor: "#4B5563", joinedAt: "Aug 2023",
    jobsDone: 142, avgScore: 72, onTimeRate: 84, nextSlotTime: "3:45 PM",
    certifications: [{ name: "ASE Level 1", issuingAuthority: "ASE International", issuedAt: "Aug 2023", expiresAt: "Aug 2026", expiresInDays: null }],
    profile: {
      dob: "5 Apr 1994", gender: "Male", address: "89, Andheri East, Mumbai", experienceYears: 2,
      serviceRadiusKm: 12, hourlyRate: 360, zone: "Mumbai East", languages: ["Malayalam", "Hindi", "English"],
      bankName: "HDFC Bank", accountMasked: "•••• 9921", ifsc: "HDFC0007788", upi: "suresh@upi",
    },
  },
  {
    id: "insp_8", name: "Priyanka Joshi", initials: "PJ", phone: "+91 98200 66778", email: "priyanka.joshi@gmail.com",
    rating: 4.7, reviewCount: 143, city: "Delhi", jobsToday: 1, distanceKm: 2.7,
    status: "available", accountStatus: "active", avatarColor: "#0891B2", joinedAt: "Dec 2021",
    jobsDone: 251, avgScore: 80, onTimeRate: 92, nextSlotTime: "12:30 PM",
    certifications: [
      { name: "BIS Certified", issuingAuthority: "Bureau of Indian Standards", issuedAt: "Dec 2021", expiresAt: "Dec 2026", expiresInDays: null },
      { name: "ASE Level 2", issuingAuthority: "ASE International", issuedAt: "Apr 2023", expiresAt: "Apr 2025", expiresInDays: null },
    ],
    profile: {
      dob: "30 Jun 1990", gender: "Female", address: "67, Karol Bagh, Delhi", experienceYears: 6,
      serviceRadiusKm: 13, hourlyRate: 440, zone: "Delhi South", languages: ["Hindi", "English", "Punjabi"],
      bankName: "Axis Bank", accountMasked: "•••• 1145", ifsc: "UTIB0008899", upi: "priyanka@upi",
    },
  },
];

// Pools for the 22 generated inspectors (insp_9..insp_30) — deterministic
// index-cycling, same convention as buildBookings()'s own generator, not
// Math.random, so the dataset is stable across renders/requests.
const GEN_FIRST_NAMES = [
  "Deepak", "Priya", "Anjali", "Sanjay", "Nitin", "Mohit", "Pooja", "Karan", "Divya", "Rohit",
  "Meera", "Vikram", "Ritu", "Manish", "Isha", "Gaurav", "Tara", "Ajay", "Shreya", "Nandini", "Arun", "Kavya",
];
const GEN_LAST_NAMES = [
  "Prasad", "Sharma", "Patel", "Reddy", "Iyer", "Verma", "Gupta", "Singh", "Menon", "Kapoor",
  "Nayak", "Chatterjee", "Bhatt", "Rathore", "Chawla", "Bose", "Pandey", "Malhotra",
];
const CERT_POOL: { name: string; issuingAuthority: string }[] = [
  { name: "ASE Level 1", issuingAuthority: "ASE International" },
  { name: "ASE Level 2", issuingAuthority: "ASE International" },
  { name: "BIS Certified", issuingAuthority: "Bureau of Indian Standards" },
  { name: "NABL Accredited", issuingAuthority: "National Accreditation Board for Testing and Calibration Laboratories" },
  { name: "EV Specialist", issuingAuthority: "Check My Car Academy" },
];
const AVATAR_COLORS = ["#E8333A", "#2563EB", "#7C3AED", "#D97706", "#0E7490", "#DB2777", "#4B5563", "#0891B2", "#16A34A", "#B45309"];
// 40% available / 20% busy / 20% offline / 20% on_leave.
const STATUS_CYCLE: InspectorAvailability[] = ["available", "busy", "offline", "available", "on_leave"];
// 21 active / 3 pending_onboarding / 3 suspended / 3 inactive per 30 records.
const ACCOUNT_STATUS_CYCLE: InspectorAccountStatus[] = [
  "active", "active", "active", "active", "active", "active", "active", "pending_onboarding", "suspended", "inactive",
];
const JOINED_CYCLE = [
  "Jan 2021", "Mar 2021", "Jun 2021", "Sep 2021", "Dec 2021", "Feb 2022", "May 2022",
  "Aug 2022", "Nov 2022", "Jan 2023", "Apr 2023", "Jul 2023", "Oct 2023", "Jan 2024",
];
const NEXT_SLOT_CYCLE = ["9:00 AM", "11:00 AM", "12:30 PM", "2:00 PM", "3:45 PM", "4:30 PM", "5:00 PM"];
const ZONE_SUFFIX = ["North", "South", "East", "West", "Central"];
const LANGUAGE_BY_CITY: Record<string, string[]> = {
  Mumbai: ["Marathi", "Hindi", "English"],
  Delhi: ["Hindi", "English", "Punjabi"],
  Bangalore: ["Kannada", "English", "Hindi"],
  Pune: ["Marathi", "Hindi", "English"],
  Chennai: ["Tamil", "English"],
  Coimbatore: ["Tamil", "English"],
  Hyderabad: ["Telugu", "Hindi", "English"],
};

function buildGeneratedInspector(i: number): Inspector {
  const id = `insp_${9 + i}`;
  const fn = GEN_FIRST_NAMES[i % GEN_FIRST_NAMES.length];
  const ln = GEN_LAST_NAMES[(i * 3) % GEN_LAST_NAMES.length];
  const name = `${fn} ${ln}`;
  const city = INSPECTOR_CITIES[i % INSPECTOR_CITIES.length];
  const rating = Number((3.5 + (i % 16) * 0.1).toFixed(1));
  const jobsDone = 10 + ((i * 37) % 490);
  const jobsToday = i % 5;
  const status = STATUS_CYCLE[i % STATUS_CYCLE.length];

  return {
    id, name, initials: `${fn[0]}${ln[0]}`,
    phone: "+91 9" + (830000000 + i * 191).toString().slice(0, 9),
    email: `${fn}.${ln}`.toLowerCase() + "@gmail.com",
    rating, reviewCount: Math.round(jobsDone * 0.6), city, jobsToday,
    distanceKm: Number((1 + (i % 12) * 0.7).toFixed(1)),
    status, accountStatus: ACCOUNT_STATUS_CYCLE[i % ACCOUNT_STATUS_CYCLE.length],
    avatarColor: AVATAR_COLORS[i % AVATAR_COLORS.length], joinedAt: JOINED_CYCLE[i % JOINED_CYCLE.length],
    jobsDone, avgScore: 70 + (i % 26), onTimeRate: 80 + (i % 20),
    nextSlotTime: jobsToday > 0 ? NEXT_SLOT_CYCLE[i % NEXT_SLOT_CYCLE.length] : null,
    certifications: [CERT_POOL[i % CERT_POOL.length], CERT_POOL[(i + 2) % CERT_POOL.length]].filter(
      (cert, idx, arr) => arr.findIndex((c) => c.name === cert.name) === idx
    ).map((cert, certIdx) => ({
      ...cert,
      issuedAt: JOINED_CYCLE[(i + certIdx) % JOINED_CYCLE.length],
      expiresAt: JOINED_CYCLE[(i + certIdx + 6) % JOINED_CYCLE.length].replace(/\d{4}/, (y) => String(Number(y) + 4)),
      expiresInDays: certIdx === 0 && i % 7 === 0 ? 20 + (i % 25) : null,
    })),
    profile: {
      dob: `${1 + (i % 28)} ${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][i % 12]} ${1985 + (i % 12)}`,
      gender: i % 2 === 0 ? "Male" : "Female",
      address: `${10 + i}, ${city} Central, ${city}`,
      experienceYears: 1 + (i % 10),
      serviceRadiusKm: 8 + (i % 13),
      hourlyRate: 350 + (i % 15) * 10,
      zone: `${city} ${ZONE_SUFFIX[i % ZONE_SUFFIX.length]}`,
      languages: LANGUAGE_BY_CITY[city] ?? ["Hindi", "English"],
      bankName: ["HDFC Bank", "ICICI Bank", "Axis Bank", "SBI", "Kotak Mahindra Bank"][i % 5],
      accountMasked: "•••• " + (1000 + i * 271).toString().slice(-4),
      ifsc: ["HDFC", "ICIC", "UTIB", "SBIN", "KKBK"][i % 5] + "000" + (1000 + i),
      upi: fn.toLowerCase() + "@upi",
    },
  };
}

function buildInspectors(): Inspector[] {
  const generated = Array.from({ length: 22 }, (_, i) => buildGeneratedInspector(i));
  return [...SEED_INSPECTORS, ...generated];
}

// Same globalThis-store pattern as mock/bookings.ts — Next.js dev can
// give different API route files their own module instance of a plain
// module-level array, so PATCH .../status wouldn't be visible to a
// sibling GET route without this.
declare global {
  // eslint-disable-next-line no-var
  var __mockInspectorStore: Inspector[] | undefined;
}

function getStore(): Inspector[] {
  if (!globalThis.__mockInspectorStore) {
    globalThis.__mockInspectorStore = buildInspectors();
  }
  return globalThis.__mockInspectorStore;
}

export interface InspectorFilters {
  city?: string;
  status?: string;
  accountStatus?: string;
  minRating?: number;
  certification?: string;
  search?: string;
  sort?: "newest" | "rating" | "jobs" | "az" | "recent";
}

function sortInspectors(list: Inspector[], sort: InspectorFilters["sort"]): Inspector[] {
  const sorted = list.slice();
  switch (sort) {
    case "rating":
      return sorted.sort((a, b) => b.rating - a.rating);
    case "jobs":
      return sorted.sort((a, b) => b.jobsDone - a.jobsDone);
    case "az":
      return sorted.sort((a, b) => a.name.localeCompare(b.name));
    case "recent":
      return sorted.sort((a, b) => b.jobsToday - a.jobsToday);
    case "newest":
    default:
      return sorted.slice().reverse();
  }
}

// Unfiltered snapshot — used by Bookings' own generator (buildBookings())
// to assign a plausible inspector to each seed booking by index.
export function getAllInspectors(): Inspector[] {
  return getStore();
}

export function listInspectors(filters: InspectorFilters = {}): Inspector[] {
  const q = (filters.search ?? "").trim().toLowerCase();
  const filtered = getStore().filter((insp) => {
    if (filters.city && filters.city !== "all" && insp.city !== filters.city) return false;
    if (filters.status && filters.status !== "all" && insp.status !== filters.status) return false;
    if (filters.accountStatus && filters.accountStatus !== "all" && insp.accountStatus !== filters.accountStatus) return false;
    if (filters.minRating && insp.rating < filters.minRating) return false;
    if (filters.certification && filters.certification !== "all" && !insp.certifications.some((c) => c.name === filters.certification)) return false;
    if (q && !(`${insp.name} ${insp.city} ${insp.phone} ${insp.id}`.toLowerCase().includes(q))) return false;
    return true;
  });
  return sortInspectors(filtered, filters.sort);
}

export function findInspectorById(id: string): Inspector | undefined {
  return getStore().find((i) => i.id === id);
}

export function updateInspector(id: string, patch: Partial<Inspector>): Inspector | undefined {
  const store = getStore();
  const index = store.findIndex((i) => i.id === id);
  if (index === -1) return undefined;
  const updated = { ...store[index], ...patch };
  store[index] = updated;
  return updated;
}

export interface CreateInspectorInput {
  fullName: string;
  phone: string; // 10-digit local, "+91 " gets prepended here
  email: string;
  dateOfBirth: string;
  gender: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  pincode: string;
  experienceYears: number;
  certifications: { name: string; issuingAuthority: string; issueDate: string; expiryDate: string }[];
  languages: string[];
  assignedCities: string[];
  serviceRadius: number;
  hourlyRate: number;
  bankName: string;
  accountNumberLast4: string;
  ifscCode: string;
  branchName: string;
  upiId: string;
}

function daysFromNow(dateStr: string): number | null {
  const target = new Date(dateStr);
  if (Number.isNaN(target.getTime())) return null;
  return Math.round((target.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
}

// Onboarding's "Add Inspector" flow appends here, so a newly created
// inspector immediately shows up in Inspector Management's own list —
// not a dead-end mock. Starts as accountStatus "pending_onboarding" and
// status "offline" (no track record yet), which is exactly what the
// existing "Pending Onboarding" stat on /inspectors already counts.
export function createInspector(input: CreateInspectorInput): Inspector {
  const store = getStore();
  const seed = store.length + 1;
  const id = `insp_${seed}`;
  const nameParts = input.fullName.trim().split(/\s+/);
  const initials = nameParts.map((p) => p[0]).join("").toUpperCase().slice(0, 2);
  const now = new Date();
  const joinedAt = now.toLocaleDateString("en-IN", { month: "short", year: "numeric" });

  const certifications: InspectorCertification[] = input.certifications.map((cert) => ({
    name: cert.name,
    issuingAuthority: cert.issuingAuthority,
    issuedAt: cert.issueDate,
    expiresAt: cert.expiryDate,
    expiresInDays: daysFromNow(cert.expiryDate),
  }));

  const inspector: Inspector = {
    id,
    name: input.fullName,
    initials,
    phone: `+91 ${input.phone}`,
    email: input.email,
    rating: 0,
    reviewCount: 0,
    city: input.city,
    jobsToday: 0,
    distanceKm: 0,
    status: "offline",
    accountStatus: "pending_onboarding",
    avatarColor: AVATAR_COLORS[seed % AVATAR_COLORS.length],
    joinedAt,
    jobsDone: 0,
    avgScore: 0,
    onTimeRate: 0,
    certifications,
    nextSlotTime: null,
    profile: {
      dob: input.dateOfBirth,
      gender: input.gender,
      address: [input.addressLine1, input.addressLine2, input.city].filter(Boolean).join(", "),
      experienceYears: input.experienceYears,
      serviceRadiusKm: input.serviceRadius,
      hourlyRate: input.hourlyRate,
      zone: input.assignedCities.join(", "),
      languages: input.languages,
      bankName: input.bankName,
      accountMasked: `•••• ${input.accountNumberLast4}`,
      ifsc: input.ifscCode,
      upi: input.upiId,
    },
  };

  globalThis.__mockInspectorStore = [inspector, ...store];
  return inspector;
}

function indexFromId(id: string): number {
  return Number(id.replace("insp_", "")) || 0;
}

// --- Nested per-inspector resources (Step 5) ---
// Pure deterministic derivations from the inspector's own record — never
// mutated, so no store/globalThis needed for these.

const JOB_CUSTOMERS = ["Priya K.", "Rahul S.", "Amit T.", "Neha M.", "Divya R.", "Karan V.", "Sneha P.", "Arun D."];
const JOB_VEHICLES = ["Creta 2022", "City 2021", "Swift 2020", "Seltos 2023", "Nexon 2022", "Innova 2019", "XUV700 2023"];

export function getInspectorJobs(id: string): InspectorJobHistoryEntry[] {
  const inspector = findInspectorById(id);
  if (!inspector) return [];
  const seed = indexFromId(id);
  const count = 5 + (seed % 4);
  const hourlyRate = inspector.profile.hourlyRate;

  return Array.from({ length: count }, (_, i) => {
    const n = seed * 7 + i;
    const cancelled = i === count - 2 && count > 3;
    const inProgress = !cancelled && i === 0;
    // Only a finalized (completed) job has a score/rating/duration/payout
    // — an in-progress job hasn't been scored yet.
    const finalized = !cancelled && !inProgress;
    const durationMin = finalized ? 45 + (n % 45) : null;
    return {
      bookingNo: `CS-2024-${142 - ((seed * 3 + i) % 40)}`,
      customer: JOB_CUSTOMERS[n % JOB_CUSTOMERS.length],
      vehicle: JOB_VEHICLES[n % JOB_VEHICLES.length],
      date: `${(2 + (n % 26))} Feb`,
      score: finalized ? 70 + (n % 26) : null,
      rating: finalized ? Number((3.8 + (n % 12) * 0.1).toFixed(1)) : null,
      durationMin,
      earnings: finalized && durationMin != null ? Math.round((durationMin / 60) * hourlyRate) : null,
      status: cancelled ? "cancelled" : inProgress ? "in_progress" : "completed",
    };
  });
}

export function getInspectorEarnings(id: string): InspectorEarnings {
  const inspector = findInspectorById(id);
  const seed = indexFromId(id);
  const rate = inspector?.profile.hourlyRate ?? 400;
  const thisMonth = 4000 + (seed % 20) * 700;
  const pendingPayout = 1500 + (seed % 10) * 270;
  const lifetime = (inspector?.jobsDone ?? 50) * Math.round(rate * 0.9);

  const months = ["Sep", "Oct", "Nov", "Dec", "Jan", "Feb"];
  const monthly = months.map((month, i) => ({
    month,
    jobs: 30 + ((seed + i * 5) % 35),
    amount: 12000 + ((seed + i * 7) % 25) * 600,
  }));

  const payouts: InspectorPayout[] = [
    {
      id: `payout_${id}_1`, payoutDate: "01 Feb 2024", periodFrom: "16 Jan 2024", periodTo: "31 Jan 2024",
      jobsCount: 18, grossAmount: 8200, tdsAmount: 410, netAmount: 7790, status: "paid", transactionId: `TXN${100000 + seed}`,
    },
    {
      id: `payout_${id}_2`, payoutDate: "15 Jan 2024", periodFrom: "01 Jan 2024", periodTo: "15 Jan 2024",
      jobsCount: 22, grossAmount: 9600, tdsAmount: 480, netAmount: 9120, status: "paid", transactionId: `TXN${100050 + seed}`,
    },
    {
      id: `payout_${id}_3`, payoutDate: "15 Feb 2024", periodFrom: "01 Feb 2024", periodTo: "15 Feb 2024",
      jobsCount: 10, grossAmount: 4200, tdsAmount: 210, netAmount: 3990, status: "pending", transactionId: null,
    },
  ];

  return { thisMonth, pendingPayout, lifetime, nextPayoutDate: "28 Feb 2026", payouts, monthly };
}

const REVIEW_TEXTS = [
  "Very thorough inspection, explained every issue clearly.",
  "On time and professional. Would book again.",
  "Report was detailed but arrived a bit late.",
  "Great communication throughout the process.",
  "Missed a minor scratch on the report, otherwise solid.",
  "Extremely knowledgeable, answered all my questions.",
];

export function getInspectorReviews(id: string): InspectorReviews {
  const inspector = findInspectorById(id);
  const seed = indexFromId(id);
  const jobs = getInspectorJobs(id);

  const breakdownRaw = [45, 32, 15, 6, 2];
  const breakdown = [5, 4, 3, 2, 1].map((stars, i) => ({
    stars,
    percentage: breakdownRaw[i],
    count: Math.round(((inspector?.reviewCount ?? 50) * breakdownRaw[i]) / 100),
  }));

  const reviews = jobs.slice(0, 5).map((job, i) => ({
    id: `review_${id}_${i}`,
    customerName: job.customer,
    rating: job.rating ?? 4.5,
    text: REVIEW_TEXTS[(seed + i) % REVIEW_TEXTS.length],
    bookingNo: job.bookingNo,
    date: job.date,
    adminResponse: i === 1 ? "Thanks for the feedback — we've shared this with the inspector." : null,
  }));

  return { breakdown, reviews };
}

export function getInspectorDocuments(id: string): InspectorDocument[] {
  const inspector = findInspectorById(id);
  const seed = indexFromId(id);
  const base: { name: string; category: string }[] = [
    { name: "Aadhaar (Front)", category: "identity" },
    { name: "Aadhaar (Back)", category: "identity" },
    { name: "PAN Card", category: "identity" },
    { name: "Driving License", category: "identity" },
    { name: "Address Proof", category: "identity" },
    { name: "Recent Photo", category: "profile" },
    { name: "Police Verification", category: "compliance" },
  ];
  const certDocs = (inspector?.certifications ?? []).map((c) => ({ name: c.name, category: "certification" }));

  return [...base, ...certDocs].map((doc, i) => {
    const n = seed + i;
    const status: InspectorDocument["status"] =
      n % 11 === 0 ? "missing" : n % 7 === 0 ? "pending" : n % 13 === 0 ? "rejected" : "verified";
    return {
      id: `doc_${id}_${i}`, name: doc.name, category: doc.category,
      uploadedAt: status === "missing" ? null : `${1 + (n % 27)} ${["Jan", "Feb", "Mar", "Apr", "May", "Jun"][n % 6]} 2023`,
      status,
    };
  });
}

const ACTIVITY_TEMPLATES: { type: string; message: (name: string) => string }[] = [
  { type: "login", message: () => "Logged in" },
  { type: "job_start", message: (name) => `Started inspection ${name}` },
  { type: "job_photos", message: () => "Uploaded 24 inspection photos" },
  { type: "job_submit", message: (name) => `Submitted report for ${name}` },
  { type: "rating", message: () => "Received a customer rating" },
  { type: "availability", message: () => "Updated availability status" },
];

export function getInspectorActivity(id: string): InspectorActivityEntry[] {
  const seed = indexFromId(id);
  const jobs = getInspectorJobs(id);
  const count = 6 + (seed % 3);

  return Array.from({ length: count }, (_, i) => {
    const template = ACTIVITY_TEMPLATES[(seed + i) % ACTIVITY_TEMPLATES.length];
    const job = jobs[i % jobs.length];
    const hour24 = 8 + ((seed + i) % 10); // 8..17
    const isPM = hour24 >= 12;
    const hour12 = hour24 > 12 ? hour24 - 12 : hour24;
    return {
      id: `activity_${id}_${i}`,
      type: template.type,
      message: template.message(job?.bookingNo ?? ""),
      at: `Today, ${hour12 < 10 ? "0" + hour12 : hour12}:${(seed + i) % 2 ? "15" : "45"} ${isPM ? "PM" : "AM"}`,
    };
  });
}

const CALENDAR_STATUS_BY_MOD: InspectorCalendarDay["status"][] = ["available", "available", "available", "booked", "blocked"];

export function getInspectorCalendar(id: string): InspectorCalendarDay[] {
  const seed = indexFromId(id);
  return Array.from({ length: 29 }, (_, i) => {
    const day = i + 1;
    const isWeekend = day % 7 === 0 || day % 7 === 6;
    const status = isWeekend ? "holiday" : CALENDAR_STATUS_BY_MOD[(seed + day) % CALENDAR_STATUS_BY_MOD.length];
    return { date: `2026-02-${String(day).padStart(2, "0")}`, status };
  });
}
