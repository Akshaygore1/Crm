import dotenv from "dotenv";
import { db, closeDatabase as closeDrizzleDatabase } from "../db";

dotenv.config();

// Export the Drizzle instance
export { db };

// For backward compatibility during migration
export const pool = db;

// Log database connection on module load
console.log("✓ Database configured");

// Export closeDatabase function
export const closeDatabase = closeDrizzleDatabase;
