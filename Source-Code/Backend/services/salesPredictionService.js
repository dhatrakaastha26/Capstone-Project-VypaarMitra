import fs from "node:fs";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import prisma from "../config/prisma.js";
import { decimalToNumber } from "../utils/mappers.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const ML_DIR = path.resolve(__dirname, "../../ML");
export const SALES_PREDICTION_SCRIPT = path.join(ML_DIR, "src", "sales_prediction.py");
export const ML_MODELS_DIR = path.join(ML_DIR, "models");

const PYTHON_IMPORT_PROBE =
    "import joblib, pandas; from sklearn.linear_model import LinearRegression; from sklearn.ensemble import RandomForestRegressor";
const PYTHON_TIMEOUT_MS = 30000;

let cachedPythonExecutable = null;

/**
 * Resolve a Python interpreter capable of importing scikit-learn, pandas, and joblib.
 * Prefers ML_PYTHON_PATH, then Source-Code/ML/.venv, then Anaconda/system Python.
 */
export function resolvePythonExecutable() {
    if (cachedPythonExecutable) {
        return cachedPythonExecutable;
    }

    const candidates = [];

    if (process.env.ML_PYTHON_PATH && process.env.ML_PYTHON_PATH.trim()) {
        candidates.push(process.env.ML_PYTHON_PATH.trim());
    }

    const venvWin = path.join(ML_DIR, ".venv", "Scripts", "python.exe");
    const venvPosix = path.join(ML_DIR, ".venv", "bin", "python");
    if (fs.existsSync(venvWin)) candidates.push(venvWin);
    if (fs.existsSync(venvPosix)) candidates.push(venvPosix);

    if (process.env.USERPROFILE) {
        const anacondaWin = path.join(process.env.USERPROFILE, "anaconda3", "python.exe");
        if (fs.existsSync(anacondaWin)) candidates.push(anacondaWin);
    }

    if (process.env.CONDA_PREFIX) {
        const condaWin = path.join(process.env.CONDA_PREFIX, "python.exe");
        const condaPosix = path.join(process.env.CONDA_PREFIX, "bin", "python");
        if (fs.existsSync(condaWin)) candidates.push(condaWin);
        if (fs.existsSync(condaPosix)) candidates.push(condaPosix);
    }

    candidates.push("python", "python3");

    for (const candidate of candidates) {
        try {
            const probe = spawnSync(candidate, ["-c", PYTHON_IMPORT_PROBE], {
                encoding: "utf-8",
                timeout: 15000,
                windowsHide: true
            });
            if (probe.status === 0) {
                cachedPythonExecutable = candidate;
                return candidate;
            }
        } catch {
            // Try next candidate
        }
    }

    throw new Error(
        "No working Python environment with scikit-learn, pandas, and joblib was found. Set ML_PYTHON_PATH or check Source-Code/ML/.venv."
    );
}

/**
 * Fetch actual Income transactions from PostgreSQL Finance table via Prisma
 * for the specified active owned business.
 */
export async function fetchBusinessIncomeTransactions(businessId, ownerId) {
    const records = await prisma.finance.findMany({
        where: {
            businessId,
            ownerId,
            transactionType: "Income"
        },
        select: {
            id: true,
            businessId: true,
            transactionType: true,
            category: true,
            amount: true,
            transactionDate: true,
            paymentMethod: true,
            entryType: true
        },
        orderBy: {
            transactionDate: "asc"
        }
    });

    return records.map((record) => ({
        id: record.id,
        businessId: record.businessId,
        transactionType: record.transactionType,
        category: record.category,
        amount: decimalToNumber(record.amount),
        transactionDate:
            record.transactionDate instanceof Date
                ? record.transactionDate.toISOString()
                : record.transactionDate,
        paymentMethod: record.paymentMethod,
        entryType: record.entryType
    }));
}

/**
 * Invoke the Python scikit-learn pipeline via stdin/stdout JSON.
 */
export function runPythonSalesPrediction({
    businessId,
    transactions,
    forceRetrain = false,
    horizonDays = 7,
    referenceDate = null,
    modelsDir = ML_MODELS_DIR,
    pythonExecutable = null
}) {
    if (!fs.existsSync(SALES_PREDICTION_SCRIPT)) {
        return Promise.reject(
            new Error(`ML sales prediction script not found at ${SALES_PREDICTION_SCRIPT}`)
        );
    }

    let pythonBin;
    try {
        pythonBin = pythonExecutable || resolvePythonExecutable();
    } catch (err) {
        return Promise.reject(err);
    }

    const args = [
        SALES_PREDICTION_SCRIPT,
        "--business-id",
        businessId,
        "--stdin",
        "--models-dir",
        modelsDir
    ];

    const payload = JSON.stringify({
        businessId,
        transactions,
        forceRetrain: Boolean(forceRetrain),
        horizonDays,
        ...(referenceDate ? { referenceDate } : {})
    });

    return new Promise((resolve, reject) => {
        const child = spawn(pythonBin, args, {
            cwd: ML_DIR,
            stdio: ["pipe", "pipe", "pipe"],
            windowsHide: true
        });

        let stdout = "";
        let stderr = "";
        let settled = false;

        const timer = setTimeout(() => {
            if (!settled) {
                settled = true;
                child.kill();
                reject(new Error("Sales prediction ML process timed out."));
            }
        }, PYTHON_TIMEOUT_MS);

        child.stdout.on("data", (chunk) => {
            stdout += chunk.toString();
        });

        child.stderr.on("data", (chunk) => {
            stderr += chunk.toString();
        });

        child.on("error", (err) => {
            clearTimeout(timer);
            if (!settled) {
                settled = true;
                reject(new Error(`Failed to start ML process: ${err.message}`));
            }
        });

        child.on("close", (code) => {
            clearTimeout(timer);
            if (settled) return;
            settled = true;

            if (code !== 0) {
                const detail = stderr.trim() || stdout.trim() || `exit code ${code}`;
                return reject(new Error(`ML sales prediction failed: ${detail}`));
            }

            try {
                const parsed = JSON.parse(stdout);
                return resolve(parsed);
            } catch (parseErr) {
                return reject(
                    new Error(`Invalid JSON returned by ML sales prediction: ${parseErr.message}`)
                );
            }
        });

        child.stdin.on("error", () => {
            // Handled via child close/error events
        });
        child.stdin.write(payload);
        child.stdin.end();
    });
}

/**
 * Fetch historical sales from PostgreSQL via Prisma and run the ML prediction pipeline.
 */
export async function getBusinessSalesPrediction(
    businessId,
    ownerId,
    { forceRetrain = false, horizonDays = 7, referenceDate = null } = {}
) {
    const transactions = await fetchBusinessIncomeTransactions(businessId, ownerId);
    return runPythonSalesPrediction({
        businessId,
        transactions,
        forceRetrain,
        horizonDays,
        referenceDate
    });
}
