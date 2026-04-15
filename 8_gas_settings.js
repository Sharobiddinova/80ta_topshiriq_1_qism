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
  return JSON.parse(fs.readFileSync(abiPath, "utf8"));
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

function toPositiveNumber(value, fieldName) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric) || numeric <= 0) {
    throw new Error(`${fieldName} musbat son bolishi kerak.`);
  }
  return numeric;
}

async function main() {
  const rpcUrl = process.env.RPC_URL || "http://127.0.0.1:8545";
  const contractAddress = process.env.CONTRACT_ADDRESS;
  const privateKeyRaw = process.env.PRIVATE_KEY;
  const sendFunction = process.env.SEND_FUNCTION || "setValue";
  const sendArgs = parseArrayEnv(process.env.SEND_ARGS, [42]);
  const gasLimitFromEnv = toPositiveNumber(process.env.GAS_LIMIT || "300000", "GAS_LIMIT");
  const gasPriceGwei = String(process.env.GAS_PRICE_GWEI || "20");

  if (!contractAddress) {
    throw new Error("CONTRACT_ADDRESS topilmadi.");
  }
  if (!privateKeyRaw) {
    throw new Error("PRIVATE_KEY topilmadi.");
  }

  const privateKey = privateKeyRaw.startsWith("0x") ? privateKeyRaw : `0x${privateKeyRaw}`;
  const web3 = new Web3(rpcUrl);
  const abi = loadAbi();
  const contract = new web3.eth.Contract(abi, contractAddress);
  const account = web3.eth.accounts.privateKeyToAccount(privateKey);

  const txData = contract.methods[sendFunction](...sendArgs).encodeABI();
  const estimatedGas = Number(
    await web3.eth.estimateGas({
      from: account.address,
      to: contractAddress,
      data: txData
    })
  );

  const finalGasLimit = Math.max(gasLimitFromEnv, Math.ceil(estimatedGas * 1.1));
  const gasPriceWei = web3.utils.toWei(gasPriceGwei, "gwei");
  const nonce = await web3.eth.getTransactionCount(account.address, "pending");
  const chainId = Number(await web3.eth.getChainId());

  const signed = await web3.eth.accounts.signTransaction(
    {
      from: account.address,
      to: contractAddress,
      data: txData,
      gas: finalGasLimit,
      gasPrice: gasPriceWei,
      nonce,
      chainId
    },
    privateKey
  );

  if (!signed.rawTransaction) {
    throw new Error("Tranzaksiya imzolanmadi.");
  }

  const receipt = await web3.eth.sendSignedTransaction(signed.rawTransaction);

  console.log("Gas sozlamalari bilan tranzaksiya yuborildi.");
  console.log("Gas limit (yakuniy):", finalGasLimit);
  console.log("Gas price (gwei):", gasPriceGwei);
  console.log("Tx hash:", receipt.transactionHash);
  console.log("Gas used:", receipt.gasUsed?.toString());
}

main().catch((error) => {
  console.error("8-topshiriqda xatolik:", error.message);
  process.exitCode = 1;
});
