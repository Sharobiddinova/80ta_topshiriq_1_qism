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
  const abi = JSON.parse(abiRaw);

  if (!Array.isArray(abi)) {
    throw new Error("ABI notogri formatda.");
  }

  return abi;
}

function getFunctionNames(abi) {
  return abi.filter((item) => item.type === "function").map((item) => item.name);
}

async function main() {
  const rpcUrl = process.env.RPC_URL || "http://127.0.0.1:8545";
  const contractAddress = process.env.CONTRACT_ADDRESS;

  if (!contractAddress) {
    throw new Error("CONTRACT_ADDRESS .env faylida berilmagan.");
  }

  const web3 = new Web3(rpcUrl);
  if (!web3.utils.isAddress(contractAddress)) {
    throw new Error("CONTRACT_ADDRESS notogri Ethereum adres.");
  }

  const abi = loadAbi();
  const contract = new web3.eth.Contract(abi, contractAddress);

  console.log("Contract object muvaffaqiyatli yaratildi.");
  console.log("Address:", contract.options.address);
  console.log("ABI funksiyalar:", getFunctionNames(abi).join(", "));
}

main().catch((error) => {
  console.error("4-topshiriqda xatolik:", error.message);
  process.exitCode = 1;
});
