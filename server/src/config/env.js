import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const serverRoot = path.resolve(__dirname, "..", "..");

dotenv.config({ path: path.join(serverRoot, ".env"), quiet: true });

const PLACEHOLDER_KEYS = new Set([
  "",
  "your_gemini_api_key_here",
  "replace_with_your_key",
]);

export function getEnvConfig() {
  const rawKey = (process.env.GEMINI_API_KEY || "").trim();
  const isKeyConfigured =
    rawKey.length > 0 && !PLACEHOLDER_KEYS.has(rawKey.toLowerCase());

  return {
    port: Number(process.env.PORT) || 5000,
    clientUrl: process.env.CLIENT_URL || "http://localhost:5173",
    geminiApiKey: rawKey,
    geminiModel: (process.env.GEMINI_MODEL || "gemini-3.5-flash-lite").trim(),
    geminiFallbackModel: (process.env.GEMINI_FALLBACK_MODEL || "").trim(),
    isGeminiConfigured: isKeyConfigured,
  };
}
