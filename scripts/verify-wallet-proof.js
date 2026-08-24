import { network } from "hardhat";
import { ethers } from "ethers";

const DEFAULT_PROOF_TX =
  "0x64f4de1898468a6225d4c380bccc052abd3aa93f0c78b726d6974a9f920d10a3";

const connection = await network.connect();
const provider = connection.ethers.provider;
const transactionHash = process.env.PROOF_TX_HASH || DEFAULT_PROOF_TX;
const transaction = await provider.getTransaction(transactionHash);

if (!transaction) {
  throw new Error(`Transaction not found: ${transactionHash}`);
}

const receipt = await provider.getTransactionReceipt(transactionHash);
if (!receipt || receipt.status !== 1) {
  throw new Error(`Transaction is not confirmed successfully: ${transactionHash}`);
}

let proof;
try {
  proof = JSON.parse(ethers.toUtf8String(transaction.data));
} catch (error) {
  throw new Error(`Transaction calldata is not a valid UTF-8 JSON proof: ${error.message}`);
}

const recoveredSigner = ethers.verifyMessage(proof.message, proof.signature);
const expected = transaction.from.toLowerCase();
const checks = {
  successful: receipt.status === 1,
  selfTransaction: transaction.to?.toLowerCase() === expected,
  zeroValue: transaction.value === 0n,
  transactionSenderMatchesPayload: proof.signer?.toLowerCase() === expected,
  signatureMatchesTransactionSender: recoveredSigner.toLowerCase() === expected,
  githubHandlePresent:
    proof.github === "jordiparis165" && proof.message.includes("jordiparis165")
};

if (Object.values(checks).some((check) => !check)) {
  throw new Error(`Proof verification failed: ${JSON.stringify(checks)}`);
}

console.log(
  JSON.stringify(
    {
      transactionHash,
      blockNumber: receipt.blockNumber,
      signer: recoveredSigner,
      github: proof.github,
      message: proof.message,
      checks
    },
    null,
    2
  )
);
