import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const abiPath = path.join(__dirname, "abi", "ContractABI.json");

try {
  const abiRaw = fs.readFileSync(abiPath, "utf8");
  const abi = JSON.parse(abiRaw);

  if (!Array.isArray(abi)) {
    throw new Error("ABI JSON array korinishida bolishi kerak.");
  }

  const functions = abi
    .filter((item) => item.type === "function")
    .map((item) => `${item.name}(${(item.inputs || []).map((input) => input.type).join(", ")})`);

  console.log("ABI muvaffaqiyatli yuklandi.");
  console.log("Topilgan funksiyalar:");
  functions.forEach((fn, index) => console.log(`${index + 1}. ${fn}`));
} catch (error) {
  console.error("ABI faylni yuklashda xatolik:", error.message);
  process.exitCode = 1;
}
