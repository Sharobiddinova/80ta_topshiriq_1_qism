import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { Web3 } from "web3";

dotenv.config();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function loadAbi() {
  const abiPath = path.join(__dirname, "abi", "ContractABI.json");
  const abiRaw = fs.readFileSync(abiPath, "utf8");
  return JSON.parse(abiRaw);
}

function parseArrayEnv(envValue, fallback) {
  if (!envValue) {
    return fallback;
  }

  try {
    const parsed = JSON.parse(envValue);
    if (!Array.isArray(parsed)) {
      throw new Error("Array bolishi kerak.");
    }
    return parsed;
  } catch (error) {
    throw new Error(`Array parse xatoligi: ${error.message}`);
  }
}

async function main() {
  const rpcUrl = process.env.RPC_URL || "http://127.0.0.1:8545";
  const contractAddress = process.env.CONTRACT_ADDRESS;
  const viewFunction = process.env.VIEW_FUNCTION || "getValue";
  const viewArgs = parseArrayEnv(process.env.VIEW_ARGS, []);

  if (!contractAddress) {
    throw new Error("CONTRACT_ADDRESS topilmadi.");
  }

  const web3 = new Web3(rpcUrl);
  const abi = loadAbi();
  const contract = new web3.eth.Contract(abi, contractAddress);

  if (typeof contract.methods[viewFunction] !== "function") {
    throw new Error(`"${viewFunction}" nomli view funksiya contractda topilmadi.`);
  }

  const result = await contract.methods[viewFunction](...viewArgs).call();
  console.log(`View natija (${viewFunction}):`, result);
}

main().catch((error) => {
  console.error("5-topshiriqda xatolik:", error.message);
  process.exitCode = 1;
});
