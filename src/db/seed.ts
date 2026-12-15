import { clinics } from "./schema";
import { db, pool } from "./index";
async function main() {
    console.log("Seeding database...");
    type NewClinic = typeof clinics.$inferInsert;

    const clinicData = [
        {
            slug: "breaststroke-mechanics-2027-03-06",
            name: "Breaststroke Mechanics",
            description: "Improve pullouts, kick efficiency and stroke timing.",
            coach_name: "Coach Peaty",
            location: "San Fernando Aquatic Center",
            starts_at: new Date("2027-03-06T18:00:00Z"),
            ends_at: new Date("2027-03-06T19:30:00Z"),
            capacity: 10
        },
        {
            slug: "art-of-butterfly-2027-03-07",
            name: "The Art of Butterfly",
            description:
              "Learn the rhythm behind an Olympic butterfly stroke. Michael covers body undulation, breathing mechanics, underwater dolphin kicks, and how to survive the final 50 of a 200 fly.",
            coach_name: "Michael Phelps",
            location: "USC Uytengsu Aquatics Center, Los Angeles, CA",
            starts_at: new Date("2027-03-07T10:00:00-08:00"),
            ends_at: new Date("2027-03-07T12:00:00-08:00"),
            capacity: 12,
          },
          {
            slug: "sprint-freestyle-built-for-speed-2027-03-13",
            name: "Sprint Freestyle: Built for Speed",
            description:
              "Every hundredth counts. Caeleb demonstrates explosive starts, breakout efficiency, high-tempo freestyle, and the mechanics behind an elite 50-meter sprint.",
            coach_name: "Caeleb Dressel",
            location: "Spieker Aquatics Center, UCLA, Los Angeles, CA",
            starts_at: new Date("2027-03-13T13:00:00-08:00"),
            ends_at: new Date("2027-03-13T14:30:00-08:00"),
            capacity: 16,
          },
          {
            slug: "backstroke-masterclass-2027-03-20",
            name: "Backstroke Masterclass",
            description:
              "Discover the secrets of elite backstroke. Ryan teaches shoulder rotation, catch positioning, underwater transitions, backstroke starts, and attacking the walls without losing momentum.",
            coach_name: "Ryan Murphy",
            location: "Rose Bowl Aquatics Center, Pasadena, CA",
            starts_at: new Date("2027-03-20T08:00:00-07:00"),
            ends_at: new Date("2027-03-20T09:15:00-07:00"),
            capacity: 15,
          },
          {
            slug: "distance-freestyle-engine-room-2027-03-21",
            name: "Distance Freestyle: Engine Room",
            description:
              "Build an engine that refuses to quit. Katie shares her approach to aerobic endurance, efficient distance freestyle, negative splitting, pacing strategy, and mental toughness during distance races.",
            coach_name: "Katie Ledecky",
            location: "USC Uytengsu Aquatics Center, Los Angeles, CA",
            starts_at: new Date("2027-03-21T09:00:00-07:00"),
            ends_at: new Date("2027-03-21T11:00:00-07:00"),
            capacity: 20,
          }
        ] satisfies NewClinic[];

    const inserted = await db
    .insert(clinics)
    .values(clinicData)
    .onConflictDoNothing({
        target: clinics.slug,
    })
    .returning({
        id: clinics.id,
        name: clinics.name,
    });

    console.log("Seeding complete!");
    console.log(`Inserted ${inserted.length} clinics.`);
    console.log(
      `Skipped ${clinicData.length - inserted.length} existing clinics.`,
    );
  }

  main()
    .catch((error) => {
      console.error("Error seeding database:", error);
      process.exitCode = 1;
    })
    .finally(async () => {
      await pool.end();
    });
