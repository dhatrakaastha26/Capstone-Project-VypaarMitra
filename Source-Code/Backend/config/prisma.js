import "dotenv/config";
import pg from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client.ts";

const globalForPrisma = globalThis;

function getPoolMax() {
    const parsed = Number.parseInt(process.env.PG_POOL_MAX || "", 10);
    return Number.isInteger(parsed) && parsed > 0 ? parsed : 2;
}

function createPrismaInstance() {
    const connectionString = process.env.DATABASE_URL;

    if (!connectionString) {
        throw new Error(
            "DATABASE_URL is missing. Set the Neon pooled connection string in your .env file."
        );
    }

    // Verified against installed pg@8.23.1 / pg-pool options.
    // Creating a pg.Pool is lazy: no TCP connection is opened until the first query runs.
    const pool = new pg.Pool({
        connectionString,
        max: getPoolMax(),
        min: 0,
        idleTimeoutMillis: 10000,
        connectionTimeoutMillis: 15000,
        allowExitOnIdle: true
    });

    // Verified against installed @prisma/adapter-pg@7.10.1 PrismaPgOptions.
    const adapter = new PrismaPg(pool, {
        disposeExternalPool: true,
        onPoolError: (err) => {
            console.error("PostgreSQL pool error:", err.message);
        },
        onConnectionError: (err) => {
            console.error("PostgreSQL connection error:", err.message);
        }
    });

    // Verified against generated PrismaClient@7.10.1 options.
    const prisma = new PrismaClient({
        adapter,
        omit: {
            user: {
                password: true
            }
        },
        log: process.env.NODE_ENV === "production" ? ["error"] : ["warn", "error"]
    });

    return { prisma, pool };
}

if (!globalForPrisma.__vyapaarPrisma) {
    globalForPrisma.__vyapaarPrisma = createPrismaInstance();
}

export const { prisma, pool } = globalForPrisma.__vyapaarPrisma;

export async function disconnectPrisma() {
    if (!globalForPrisma.__vyapaarPrisma) {
        return;
    }

    const { prisma: client } = globalForPrisma.__vyapaarPrisma;
    // disposeExternalPool: true causes prisma.$disconnect() to also call pool.end().
    await client.$disconnect();
    delete globalForPrisma.__vyapaarPrisma;
}

export default prisma;
