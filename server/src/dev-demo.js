/**
 * Demo mode — try the site without setting up MongoDB Atlas.
 *
 *   npm run demo
 *
 * Starts an in-memory MongoDB, seeds demo data into it, and runs the API.
 * All data is lost when the server stops, so this is for previewing and
 * testing only. For real use, set MONGO_URI in .env and run `npm run dev`.
 */
import "dotenv/config";

process.env.USE_MEMORY_DB = "true";
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.startsWith("change-this")) {
  process.env.JWT_SECRET = "demo-only-secret-" + Math.random().toString(36).slice(2);
}

const { connectDB } = await import("./db.js");
const { seedData } = await import("./seed.js");

await connectDB();
await seedData();

const { startServer } = await import("./index.js");
startServer();

console.log(`
  ===========================================================
   DEMO MODE is running (data will NOT be saved)

   Now run this in a second terminal:
     cd client && npm run dev

   Site        : http://localhost:5173
   Admin panel : http://localhost:5173/admin/login
   Email       : ${process.env.ADMIN_EMAIL || "admin@gajjudigitalstick.com"}
   Password    : ${process.env.ADMIN_PASSWORD || "Gajju@12345"}
  ===========================================================
`);
