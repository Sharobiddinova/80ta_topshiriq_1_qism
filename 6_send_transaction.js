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

function normalizePrivateKey(pk) {
  if (!pk) {
    throw new Error("PRIVATE_KEY .env ichida berilmagan.");
  }

  return pk.startsWith("0x") ? pk : `0x${pk}`;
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
  const privateKey = normalizePrivateKey(process.env.PRIVATE_KEY);
  const sendFunction = process.env.SEND_FUNCTION || "setValue";
  const sendArgs = parseArrayEnv(process.env.SEND_ARGS, [42]);

  if (!contractAddress) {
    throw new Error("CONTRACT_ADDRESS topilmadi.");
  }

  const web3 = new Web3(rpcUrl);
  const abi = loadAbi();
  const contract = new web3.eth.Contract(abi, contractAddress);
  const account = web3.eth.accounts.privateKeyToAccount(privateKey);
  const fromAddress = process.env.FROM_ADDRESS || account.address;

  if (fromAddress.toLowerCase() !== account.address.toLowerCase()) {
    throw new Error("FROM_ADDRESS va PRIVATE_KEY bir-biriga mos emas.");
  }

  if (typeof contract.methods[sendFunction] !== "function") {
    throw new Error(`"${sendFunction}" nomli send funksiya topilmadi.`);
  }

  const txData = contract.methods[sendFunction](...sendArgs).encodeABI();
  const gasEstimate = await web3.eth.estimateGas({
    from: fromAddress,
    to: contractAddress,
    data: txData
  });

  const chainId = Number(await web3.eth.getChainId());
  const nonce = await web3.eth.getTransactionCount(fromAddress, "pending");
  const gas = BigInt(Math.ceil(Number(gasEstimate) * 1.2));
  const gasPrice = await web3.eth.getGasPrice();

  const tx = {
    from: fromAddress,
    to: contractAddress,
    data: txData,
    gas,
    gasPrice,
    nonce,
    chainId
  };

  const signed = await web3.eth.accounts.signTransaction(tx, privateKey);
  if (!signed.rawTransaction) {
    throw new Error("Tranzaksiya imzolanmadi.");
  }

  const receipt = await web3.eth.sendSignedTransaction(signed.rawTransaction);

  console.log("Tranzaksiya yuborildi.");
  console.log("Tx Hash:", receipt.transactionHash);
  console.log("Block Number:", receipt.blockNumber);
}

main().catch((error) => {
  console.error("6-topshiriqda xatolik:", error.message);
  process.exitCode = 1;
});
