import mongoose from "mongoose";

let memoryServer = null;

export async function connectDB() {
  let uri = process.env.MONGO_URI;

  /* ---- Dev-only: bina Atlas ke test karne ke liye in-memory MongoDB ----
     .env mein USE_MEMORY_DB=true karein. Data restart par mit jaata hai,
     isliye ise sirf local testing ke liye use karein. */
  if (process.env.USE_MEMORY_DB === "true") {
    const { MongoMemoryServer } = await import("mongodb-memory-server");
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri("gajju");
    console.log("\u26a0  Using in-memory MongoDB (data will NOT be saved)");
  }

  if (!uri || uri.includes("USER:PASSWORD")) {
    console.error(`
  ======================================================
   MONGO_URI is not set.

   Open server/.env and paste your MongoDB Atlas
   connection string (the free cluster works fine):
   https://www.mongodb.com/cloud/atlas/register

   Or, to try the site without a database, set
   USE_MEMORY_DB=true in .env
  ======================================================
`);
    process.exit(1);
  }

  mongoose.set("strictQuery", true);
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 15000 });
  console.log("✓ MongoDB connected");
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) await memoryServer.stop();
}
