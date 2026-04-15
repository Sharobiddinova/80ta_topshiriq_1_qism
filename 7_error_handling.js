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

function friendlyErrorMessage(error) {
  const raw = (error && error.message ? error.message : String(error)).toLowerCase();

  if (raw.includes("insufficient funds")) {
    return "Balans yetarli emas. Local account balansini tekshiring.";
  }
  if (raw.includes("user denied")) {
    return "Foydalanuvchi tranzaksiyani rad etdi.";
  }
  if (raw.includes("invalid address")) {
    return "Contract address notogri berilgan.";
  }
  if (raw.includes("connection") || raw.includes("failed to fetch")) {
    return "RPC bilan aloqa muammosi bor. Localhost node ishga tushganini tekshiring.";
  }

  return error.message || "Noma'lum xatolik yuz berdi.";
}

async function runWithErrorHandling(taskName, handler) {
  try {
    const result = await handler();
    console.log(`[${taskName}] Muvaffaqiyatli bajarildi.`);
    return result;
  } catch (error) {
    console.error(`[${taskName}] Xatolik: ${friendlyErrorMessage(error)}`);
    if (process.env.DEBUG === "true") {
      console.error("Original error:", error);
    }
    process.exitCode = 1;
    return null;
  }
}

async function main() {
  const rpcUrl = process.env.RPC_URL || "http://127.0.0.1:8545";
  const contractAddress = process.env.CONTRACT_ADDRESS;
  const mode = process.env.MODE || "view";
  const viewFunction = process.env.VIEW_FUNCTION || "getValue";
  const sendFunction = process.env.SEND_FUNCTION || "setValue";
  const viewArgs = parseArrayEnv(process.env.VIEW_ARGS, []);
  const sendArgs = parseArrayEnv(process.env.SEND_ARGS, [42]);

  if (!contractAddress) {
    throw new Error("CONTRACT_ADDRESS .env ichida berilmagan.");
  }

  const web3 = new Web3(rpcUrl);
  const abi = loadAbi();
  const contract = new web3.eth.Contract(abi, contractAddress);

  if (mode === "view") {
    await runWithErrorHandling("View funksiyani chaqirish", async () => {
      const result = await contract.methods[viewFunction](...viewArgs).call();
      console.log("Natija:", result);
      return result;
    });
    return;
  }

  if (mode === "send") {
    await runWithErrorHandling("Send tranzaksiya", async () => {
      const privateKeyRaw = process.env.PRIVATE_KEY;
      if (!privateKeyRaw) {
        throw new Error("MODE=send uchun PRIVATE_KEY kerak.");
      }

      const privateKey = privateKeyRaw.startsWith("0x") ? privateKeyRaw : `0x${privateKeyRaw}`;
      const account = web3.eth.accounts.privateKeyToAccount(privateKey);
      const txData = contract.methods[sendFunction](...sendArgs).encodeABI();
      const gasEstimate = await web3.eth.estimateGas({ from: account.address, to: contractAddress, data: txData });
      const gas = BigInt(Math.ceil(Number(gasEstimate) * 1.2));
      const gasPrice = await web3.eth.getGasPrice();
      const nonce = await web3.eth.getTransactionCount(account.address, "pending");
      const chainId = Number(await web3.eth.getChainId());

      const signed = await web3.eth.accounts.signTransaction(
        {
          from: account.address,
          to: contractAddress,
          data: txData,
          gas,
          gasPrice,
          nonce,
          chainId
        },
        privateKey
      );

      if (!signed.rawTransaction) {
        throw new Error("Tranzaksiya imzolanmadi.");
      }

      const receipt = await web3.eth.sendSignedTransaction(signed.rawTransaction);
      console.log("Tx Hash:", receipt.transactionHash);
      return receipt;
    });
    return;
  }

  throw new Error("MODE faqat 'view' yoki 'send' bolishi kerak.");
}

main().catch((error) => {
  console.error("7-topshiriqdagi umumiy xatolik:", friendlyErrorMessage(error));
  process.exitCode = 1;
});
