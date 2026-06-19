/**
 * Seed script — populates the database with realistic demo data for the
 * UMD College Park sublease market.
 *
 * Run with: npm run seed   (configured via the "prisma.seed" key in package.json)
 *
 * Idempotent: seed users are upserted by email, and their listings are wiped
 * and recreated on every run. Real (non-seed) user data is left untouched.
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const UNIVERSITY = "University of Maryland, College Park";

// A small roster of student listers. The first is the primary demo account and
// owns most of the listings so its dashboard analytics look rich on login.
const SEED_USERS = [
  {
    email: "demo@umd.edu",
    name: "Demo Terrapin",
    pronouns: "they/them",
    phone: "(301) 555-0142",
    bio: "Senior at UMD subletting a few places while friends study abroad. Quick to respond — just message me!",
  },
  {
    email: "maya.patel@umd.edu",
    name: "Maya Patel",
    pronouns: "she/her",
    phone: "(240) 555-0188",
    bio: "Junior studying computer science. Clean, quiet, and looking for someone to take over my lease.",
  },
  {
    email: "jordan.lee@umd.edu",
    name: "Jordan Lee",
    pronouns: "he/him",
    phone: "(301) 555-0199",
    bio: "Grad student in the iSchool. Love my apartment but heading home for the summer.",
  },
  {
    email: "sofia.ramirez@umd.edu",
    name: "Sofia Ramirez",
    pronouns: "she/her",
    phone: "(202) 555-0123",
    bio: "Public health major. Friendly roommates and a great spot near the shuttle.",
  },
];

// Reliable Unsplash interior/apartment photos (whitelisted in next.config.ts).
const PHOTO_IDS = [
  "1522708323590-d24dbb6b0267",
  "1502672260266-1c1ef2d93688",
  "1560448204-e02f11c3d0e2",
  "1484154218962-a197022b5858",
  "1493809842364-78817add7ffb",
  "1556912173-3bb406ef7e77",
  "1505691938895-1758d7feb511",
  "1567767292278-a4f21aa2d36e",
  "1554995207-c18c203602cb",
  "1560185007-cde436f6a4d0",
  "1502005229762-cf1b2da7c5d6",
  "1586023492125-27b2c045efd7",
  "1598928506311-c55ded91a20c",
  "1560448075-bb485b067938",
  "1522771739844-6a9f6d5f14af",
  "1505873242700-f289a29e1e0f",
];

function photo(i: number): string {
  const id = PHOTO_IDS[i % PHOTO_IDS.length];
  return `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1200&q=80`;
}

/** Pick `count` photo URLs starting at `offset`. */
function photos(offset: number, count: number): string[] {
  return Array.from({ length: count }, (_, k) => photo(offset + k));
}

const d = (s: string) => new Date(`${s}T00:00:00.000Z`);
const dollars = (n: number) => Math.round(n * 100);

// Days-ago helper so the "listings over time" chart shows a real trend.
function daysAgo(n: number): Date {
  const dt = new Date();
  dt.setUTCDate(dt.getUTCDate() - n);
  return dt;
}

function daysFromNow(n: number): Date {
  const dt = new Date();
  dt.setUTCDate(dt.getUTCDate() + n);
  return dt;
}

const AMENITY_POOL = ["furnished", "laundry", "pets", "parking", "utilities"];

// Deterministic, varied amenity subset per listing.
function amenitiesFor(i: number): string[] {
  const picks = AMENITY_POOL.filter((_, idx) => (i + idx) % 2 === 0);
  return picks.length ? picks : ["furnished"];
}

type SeedListing = {
  owner: number; // index into SEED_USERS
  title: string;
  description: string;
  priceDollars: number;
  location: string;
  beds: number;
  baths: number;
  rooms: number;
  startDate: string;
  endDate: string;
  photoOffset: number;
  photoCount: number;
  createdDaysAgo: number;
};

// Listings cluster around real College Park complexes — like the actual market,
// a handful of big buildings dominate, which gives the admin "top locations"
// chart a natural ranking.
const LISTINGS: SeedListing[] = [
  {
    owner: 0,
    title: "Studio at The Varsity — pool & gym included",
    description:
      "Modern studio in The Varsity with floor-to-ceiling windows. Rooftop pool, 24/7 fitness center, study lounges, and a shuttle to campus. In-unit laundry. Perfect for a grad student or anyone who wants a quiet place to focus.",
    priceDollars: 1650,
    location: "The Varsity, College Park",
    beds: 0,
    baths: 1,
    rooms: 1,
    startDate: "2026-08-20",
    endDate: "2027-05-31",
    photoOffset: 4,
    photoCount: 3,
    createdDaysAgo: 142,
  },
  {
    owner: 0,
    title: "1BR at Terrapin Row, steps from campus",
    description:
      "Spacious one-bedroom in Terrapin Row, the closest luxury building to campus. Granite counters, stainless appliances, and a private balcony over the courtyard. Resort-style pool and clubhouse. Lease takeover available now.",
    priceDollars: 1450,
    location: "Terrapin Row, College Park",
    beds: 1,
    baths: 1,
    rooms: 1,
    startDate: "2026-07-01",
    endDate: "2027-06-30",
    photoOffset: 7,
    photoCount: 3,
    createdDaysAgo: 121,
  },
  {
    owner: 0,
    title: "Room in University View with skyline views",
    description:
      "Furnished bedroom in a 4-bed/2-bath at University View. Top-floor unit with great views, free shuttle, tanning beds, and a movie theater on site. Easygoing engineering roommates. All utilities and high-speed internet included.",
    priceDollars: 1025,
    location: "University View, College Park",
    beds: 1,
    baths: 1,
    rooms: 4,
    startDate: "2026-08-25",
    endDate: "2027-08-15",
    photoOffset: 2,
    photoCount: 3,
    createdDaysAgo: 98,
  },
  {
    owner: 0,
    title: "Sunny private room in Old Town College Park",
    description:
      "Bright furnished bedroom in a 3-bedroom house two blocks off Route 1. Walk to the Metro, Stamp, and everything on Baltimore Ave. Backyard, washer/dryer, and friendly housemates. Utilities split three ways.",
    priceDollars: 850,
    location: "Old Town College Park",
    beds: 1,
    baths: 1,
    rooms: 3,
    startDate: "2026-06-01",
    endDate: "2026-08-15",
    photoOffset: 0,
    photoCount: 4,
    createdDaysAgo: 76,
  },
  {
    owner: 0,
    title: "Shared room on Knox Road — cheapest near campus",
    description:
      "Budget-friendly shared room in the classic Knox Box apartments on Knox Road. Literally across the street from campus and Fraternity Row. Great for someone taking summer classes. Heat and water included.",
    priceDollars: 575,
    location: "Knox Road, College Park",
    beds: 1,
    baths: 1,
    rooms: 2,
    startDate: "2026-06-01",
    endDate: "2026-07-31",
    photoOffset: 10,
    photoCount: 2,
    createdDaysAgo: 54,
  },
  {
    owner: 0,
    title: "Modern 1BR at The Domain College Park",
    description:
      "One-bedroom at The Domain with smart-home features, a huge gym, and a saltwater pool. Walking distance to the Discovery District and Whole Foods. In-unit washer/dryer. Subletting because I'm doing a co-op in the spring.",
    priceDollars: 1575,
    location: "The Domain, College Park",
    beds: 1,
    baths: 1,
    rooms: 1,
    startDate: "2026-09-01",
    endDate: "2027-05-31",
    photoOffset: 9,
    photoCount: 3,
    createdDaysAgo: 33,
  },
  {
    owner: 0,
    title: "Cozy basement studio in Old Town College Park",
    description:
      "Private walk-out basement studio with its own entrance, kitchenette, and bathroom. Super quiet, perfect for a grad student or anyone who values privacy. Street parking is easy. Available for the fall semester only.",
    priceDollars: 900,
    location: "Old Town College Park",
    beds: 0,
    baths: 1,
    rooms: 1,
    startDate: "2026-08-20",
    endDate: "2026-12-20",
    photoOffset: 6,
    photoCount: 2,
    createdDaysAgo: 12,
  },
  {
    owner: 1,
    title: "Private room at University View II",
    description:
      "Furnished room in a friendly 4-person unit at University View II. Close to the shuttle and the 104 bus. Big kitchen, dishwasher, in-unit laundry, and a study room downstairs. Looking for a tidy roommate.",
    priceDollars: 1050,
    location: "University View, College Park",
    beds: 1,
    baths: 2,
    rooms: 4,
    startDate: "2026-08-15",
    endDate: "2027-07-31",
    photoOffset: 1,
    photoCount: 3,
    createdDaysAgo: 88,
  },
  {
    owner: 1,
    title: "1BR at The Varsity — top floor, great light",
    description:
      "Bright one-bedroom on the top floor of The Varsity. Floor-to-ceiling windows, walk-in closet, and quick elevator access to the rooftop pool. Steps from the shuttle stop. First and last month required.",
    priceDollars: 1700,
    location: "The Varsity, College Park",
    beds: 1,
    baths: 1,
    rooms: 1,
    startDate: "2026-08-20",
    endDate: "2027-05-31",
    photoOffset: 11,
    photoCount: 2,
    createdDaysAgo: 64,
  },
  {
    owner: 1,
    title: "Private room near Berwyn — walk to shuttle",
    description:
      "Furnished room in a friendly 3-person house in the Berwyn neighborhood. Close to the 104 bus and the College Park Metro. Big kitchen, dishwasher, and a porch. Looking for a tidy roommate (we're all women in the house).",
    priceDollars: 780,
    location: "Berwyn, College Park",
    beds: 1,
    baths: 1,
    rooms: 3,
    startDate: "2026-07-15",
    endDate: "2027-01-15",
    photoOffset: 5,
    photoCount: 2,
    createdDaysAgo: 41,
  },
  {
    owner: 2,
    title: "Room with private bath at Landmark",
    description:
      "Bedroom with private bath in a 2-bed unit at Landmark. Two-story lobby, golf simulator, podcast studio, and a rooftop pool with a view of campus. Steps from the Purple Line stop. All-inclusive rent, fully furnished.",
    priceDollars: 1350,
    location: "Landmark, College Park",
    beds: 1,
    baths: 1,
    rooms: 2,
    startDate: "2026-08-18",
    endDate: "2027-08-10",
    photoOffset: 3,
    photoCount: 3,
    createdDaysAgo: 73,
  },
  {
    owner: 2,
    title: "1BR at The Domain — quiet courtyard view",
    description:
      "Quiet one-bedroom at The Domain facing the courtyard (not the road). Smart locks, a great gym, and a free shuttle to campus. Non-smoking, no parties — looking for a serious student or young professional.",
    priceDollars: 1525,
    location: "The Domain, College Park",
    beds: 1,
    baths: 1,
    rooms: 1,
    startDate: "2026-09-01",
    endDate: "2027-05-31",
    photoOffset: 13,
    photoCount: 3,
    createdDaysAgo: 50,
  },
  {
    owner: 2,
    title: "2BR at Terrapin Row for grad students",
    description:
      "Two-bedroom, two-bath at Terrapin Row — perfect for grad students or a quiet pair. Closest building to campus, with a fitness center and study rooms. Subletting both rooms together. Off-street parking available.",
    priceDollars: 1300,
    location: "Terrapin Row, College Park",
    beds: 2,
    baths: 2,
    rooms: 2,
    startDate: "2026-08-01",
    endDate: "2027-05-31",
    photoOffset: 8,
    photoCount: 3,
    createdDaysAgo: 27,
  },
  {
    owner: 3,
    title: "1BR at Aspen Heights — patio & community",
    description:
      "Cottage-style one-bedroom at Aspen Heights with a private patio, resort pool, and weekly community events. The free shuttle runs to campus every 15 minutes. Subletting for spring while I student-teach off campus.",
    priceDollars: 1150,
    location: "Aspen Heights, College Park",
    beds: 1,
    baths: 1,
    rooms: 1,
    startDate: "2027-01-05",
    endDate: "2027-07-31",
    photoOffset: 12,
    photoCount: 3,
    createdDaysAgo: 19,
  },
  {
    owner: 3,
    title: "Summer room at University View — all inclusive",
    description:
      "One room open for the summer in a 4-bedroom at University View. Fully furnished, all utilities and internet included, and the rooftop amenities are unbeatable in July. Looking for someone social and easygoing.",
    priceDollars: 995,
    location: "University View, College Park",
    beds: 1,
    baths: 2,
    rooms: 4,
    startDate: "2026-06-01",
    endDate: "2026-08-31",
    photoOffset: 14,
    photoCount: 2,
    createdDaysAgo: 6,
  },
];

async function main() {
  console.log("🌱 Seeding SubleaseHub...");

  const passwordHash = await bcrypt.hash("password123", 12);

  // Upsert seed users (idempotent on email).
  const users = [];
  for (const u of SEED_USERS) {
    const user = await prisma.user.upsert({
      where: { email: u.email },
      update: {
        name: u.name,
        pronouns: u.pronouns,
        phone: u.phone,
        university: UNIVERSITY,
        bio: u.bio,
      },
      create: {
        email: u.email,
        passwordHash,
        name: u.name,
        pronouns: u.pronouns,
        phone: u.phone,
        university: UNIVERSITY,
        bio: u.bio,
      },
    });
    users.push(user);
  }
  console.log(`👤 Upserted ${users.length} users`);

  // Clear out existing listings for the seed users so reruns stay clean
  // (cascades remove their messages too). Real users are untouched.
  const seedUserIds = users.map((u) => u.id);
  await prisma.listing.deleteMany({ where: { userId: { in: seedUserIds } } });

  // Create listings.
  const created = [];
  for (const [i, l] of LISTINGS.entries()) {
    const listing = await prisma.listing.create({
      data: {
        userId: users[l.owner].id,
        title: l.title,
        description: l.description,
        price: dollars(l.priceDollars),
        location: l.location,
        beds: l.beds,
        baths: l.baths,
        rooms: l.rooms,
        startDate: d(l.startDate),
        endDate: d(l.endDate),
        photos: photos(l.photoOffset, l.photoCount),
        amenities: amenitiesFor(i),
        isActive: true,
        // Most live 30 days; a couple expire soon to showcase the renewal flow.
        expiresAt: daysFromNow(i % 5 === 0 ? 5 : 30),
        createdAt: daysAgo(l.createdDaysAgo),
      },
    });
    created.push(listing);
  }
  console.log(`🏠 Created ${created.length} listings`);

  // A few sample messages so dashboards/threads aren't empty.
  // Other students reach out to the demo user (0) about their listings.
  const demo = users[0];
  const inquiries: { from: number; listingIdx: number; text: string; read: boolean }[] = [
    { from: 1, listingIdx: 3, text: "Hi! Is the room in Old Town still available for June? I take summer classes at UMD.", read: false },
    { from: 2, listingIdx: 1, text: "Love the Terrapin Row 1BR — could I tour it this weekend?", read: false },
    { from: 3, listingIdx: 0, text: "Is the studio at The Varsity still open for fall? What's included in rent?", read: true },
  ];

  let msgCount = 0;
  for (const q of inquiries) {
    const listing = created[q.listingIdx];
    if (!listing || listing.userId !== demo.id) continue;
    await prisma.message.create({
      data: {
        senderId: users[q.from].id,
        recipientId: demo.id,
        listingId: listing.id,
        messageText: q.text,
        isRead: q.read,
      },
    });
    msgCount++;
  }
  console.log(`💬 Created ${msgCount} sample messages`);

  console.log("\n✅ Seed complete!");
  console.log("   Demo login →  demo@umd.edu  /  password123");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
