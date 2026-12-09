import "dotenv/config";
import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

type HotelSeed = {\n  slug: string; name: string; city: string; description: string; imageUrl: string;\n  rating: number; amenities: string[]; rooms: [string, string, number, number, number][];\n};\n\nconst hotels: HotelSeed[] = [
  {
    slug: "coastal-haven-goa",
    name: "Coastal Haven Resort",
    city: "Goa",
    description: "A relaxed coastal stay near the beach.",
    imageUrl: "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=1200",
    rating: 4.8,
    amenities: ["Pool", "Wi-Fi", "Breakfast"],
    rooms: [
      ["Deluxe Garden Room", "Garden-facing king room", 2, 8, 5200],
      ["Ocean View Suite", "Balcony suite with sea views", 3, 4, 8400],
    ],
  },
  {
    slug: "hillside-retreat-shimla",
    name: "Hillside Retreat",
    city: "Shimla",
    description: "A quiet mountain stay with valley views.",
    imageUrl: "https://images.unsplash.com/photo-1518780664697-55e3ad937233?w=1200",
    rating: 4.7,
    amenities: ["Mountain view", "Restaurant", "Wi-Fi"],
    rooms: [
      ["Valley View Room", "Valley-facing room", 2, 10, 4300],
      ["Family Cottage", "Two-room family cottage", 4, 3, 7600],
    ],
  },
  {
    slug: "city-light-jaipur",
    name: "The City Light Jaipur",
    city: "Jaipur",
    description: "A boutique hotel near the historic centre.",
    imageUrl: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200",
    rating: 4.6,
    amenities: ["Restaurant", "Wi-Fi", "Airport transfer"],
    rooms: [["Classic Double", "Modern double room", 2, 12, 3600]],
  },
];

async function main() {
  const passwordHash = await bcrypt.hash("TripSphere@123", 12);

  const users: Array<{ email: string; name: string; role: Role }> = [
    { email: "traveler@trisphere.demo", name: "Demo Traveler", role: "TRAVELER" },
    { email: "manager@trisphere.demo", name: "Demo Manager", role: "PROPERTY_MANAGER" },
    { email: "admin@trisphere.demo", name: "Demo Admin", role: "ADMIN" },
  ];

  for (const user of users) {
    await db.user.upsert({
      where: { email: user.email },
      update: {},
      create: { ...user, passwordHash },
    });
  }

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  for (const hotel of hotels) {
    const { rooms, ...propertyData } = hotel;
    const property = await db.property.upsert({
      where: { slug: hotel.slug },
      update: propertyData,
      create: { ...propertyData, country: "India" },
    });

    for (const [name, description, maxGuests, totalRooms, rate] of rooms) {
      const roomType = await db.roomType.upsert({
        where: { propertyId_name: { propertyId: property.id, name } },
        update: { description, maxGuests, totalRooms, baseRate: rate },
        create: {
          propertyId: property.id,
          name,
          description,
          maxGuests,
          totalRooms,
          baseRate: rate,
        },
      });

      const inventory = Array.from({ length: 180 }, (_, index) => {
        const date = new Date(today);
        date.setUTCDate(today.getUTCDate() + index);
        return {
          roomTypeId: roomType.id,
          date,
          availableRooms: totalRooms,
          nightlyRate: rate,
        };
      });

      await db.nightInventory.createMany({
        data: inventory,
        skipDuplicates: true,
      });
    }
  }

  console.log("TripSphere demo data seeded successfully.");
}

main()
  .catch((error) => {
    console.error("TripSphere seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.$disconnect();
  });
