/**
 * Opt-in helper script to seed realistic 45-day sample transactions from
 * Source-Code/ML/datasets/sample_sales_transactions.json into PostgreSQL (Finance table)
 * for an existing active Business so you can test Sales Prediction in the dashboard.
 *
 * Usage:
 *   node scripts/seedSalesDataset.js --business-id <BUSINESS_UUID>
 *   node scripts/seedSalesDataset.js --email <USER_EMAIL>
 *   node scripts/seedSalesDataset.js --list
 */

import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import prisma, { disconnectPrisma } from "../config/prisma.js";
import { toPrismaPaymentMethod } from "../utils/mappers.js";
import { isValidUUID } from "../utils/validators.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SAMPLE_DATASET_PATH = path.resolve(
    __dirname,
    "../../ML/datasets/sample_sales_transactions.json"
);

function parseCliArgs(argv) {
    const out = { list: false, dryRun: false, businessId: "", email: "" };
    for (let i = 0; i < argv.length; i++) {
        const arg = argv[i];
        if (arg === "--list") out.list = true;
        else if (arg === "--dry-run") out.dryRun = true;
        else if (arg === "--business-id" && argv[i + 1]) out.businessId = argv[++i].trim();
        else if (arg === "--email" && argv[i + 1]) out.email = argv[++i].trim().toLowerCase();
    }
    return out;
}

async function main() {
    const args = parseCliArgs(process.argv.slice(2));

    if (args.list || (!args.businessId && !args.email)) {
        const businesses = await prisma.business.findMany({
            where: { isActive: true },
            select: {
                id: true,
                businessName: true,
                category: true,
                owner: { select: { email: true, name: true } }
            },
            orderBy: { createdAt: "desc" },
            take: 20
        });

        console.log("Active Businesses:");
        if (businesses.length === 0) {
            console.log("  No active businesses found. Register a business in the app first.");
        } else {
            for (const b of businesses) {
                console.log(
                    `  - ${b.id} | ${b.businessName} (${b.category}) | Owner: ${b.owner?.email}`
                );
            }
            console.log("\nRun with: node scripts/seedSalesDataset.js --business-id <BUSINESS_UUID>");
        }
        return;
    }

    let business = null;
    if (args.businessId) {
        if (!isValidUUID(args.businessId)) {
            throw new Error(`Invalid business UUID: ${args.businessId}`);
        }
        business = await prisma.business.findFirst({
            where: { id: args.businessId, isActive: true },
            select: { id: true, ownerId: true, businessName: true }
        });
    } else if (args.email) {
        business = await prisma.business.findFirst({
            where: { isActive: true, owner: { email: args.email } },
            select: { id: true, ownerId: true, businessName: true },
            orderBy: { createdAt: "desc" }
        });
    }

    if (!business) {
        throw new Error("Target active business not found.");
    }

    const rawRows = JSON.parse(fs.readFileSync(SAMPLE_DATASET_PATH, "utf-8"));
    const recordsToInsert = rawRows.map((row) => {
        const pmCheck = toPrismaPaymentMethod(row.paymentMethod);
        return {
            businessId: business.id,
            ownerId: business.ownerId,
            entryType: row.entryType === "DailySummary" ? "DailySummary" : "Individual",
            transactionType: row.transactionType === "Expense" ? "Expense" : "Income",
            category: String(row.category || "Sales"),
            amount: Number(row.amount).toFixed(2),
            description: row.description ? `[Sample Dataset] ${row.description}`.slice(0, 300) : null,
            transactionDate: new Date(row.transactionDate),
            paymentMethod: pmCheck.value || "Cash"
        };
    });

    if (args.dryRun) {
        console.log(
            `Dry run: prepared ${recordsToInsert.length} transactions for "${business.businessName}" (${business.id}).`
        );
        return;
    }

    const result = await prisma.finance.createMany({
        data: recordsToInsert
    });

    console.log(
        `Inserted ${result.count} sample transactions into Finance for "${business.businessName}" (${business.id}).`
    );
}

main()
    .catch((err) => {
        console.error("Seed Sales Dataset Error:", err.message);
        process.exitCode = 1;
    })
    .finally(async () => {
        await disconnectPrisma();
    });
