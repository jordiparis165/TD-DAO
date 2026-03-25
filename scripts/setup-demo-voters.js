import { network } from "hardhat";
import { ethers } from "ethers";
import { readDeployment } from "../utils/deployment.js";
import { parseCliArgs } from "../utils/governance.js";

const DEFAULT_AMOUNT = "50000";

function parseCommaSeparated(value) {
  return (value ?? "")
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);
}

function parseAmounts(rawAmounts, count) {
  const amounts = parseCommaSeparated(rawAmounts);

  if (amounts.length === 0) {
    return Array.from({ length: count }, () => DEFAULT_AMOUNT);
  }

  if (amounts.length === 1 && count > 1) {
    return Array.from({ length: count }, () => amounts[0]);
  }

  if (amounts.length !== count) {
    throw new Error(
      `Expected ${count} amount values, received ${amounts.length}.`
    );
  }

  return amounts;
}

async function main() {
  const args = parseCliArgs();
  const { ethers: hhEthers } = await network.connect();
  const [deployer] = await hhEthers.getSigners();
  const chainId = Number((await hhEthers.provider.getNetwork()).chainId);
  const deployment = readDeployment(chainId);
  const token = await hhEthers.getContractAt(
    "GovernanceToken",
    deployment.contracts.governanceToken
  );

  const addresses = parseCommaSeparated(
    args.addresses ?? process.env.DEMO_VOTER_ADDRESSES
  );

  if (addresses.length === 0) {
    throw new Error(
      "No demo voter addresses provided. Use --addresses or DEMO_VOTER_ADDRESSES."
    );
  }

  const amounts = parseAmounts(
    args.amounts ?? process.env.DEMO_VOTER_AMOUNTS,
    addresses.length
  );

  console.log(`Deployer: ${deployer.address}`);
  console.log(`Governance token: ${token.target}`);

  for (let index = 0; index < addresses.length; index += 1) {
    const address = addresses[index];
    const parsedAmount = ethers.parseUnits(amounts[index], 18);
    const balanceBefore = await token.balanceOf(address);
    const transferTx = await token.transfer(address, parsedAmount);
    await transferTx.wait();
    const balanceAfter = await token.balanceOf(address);

    console.log(
      [
        `Recipient #${index + 1}: ${address}`,
        `amount=${amounts[index]} TDGT`,
        `before=${ethers.formatUnits(balanceBefore, 18)} TDGT`,
        `after=${ethers.formatUnits(balanceAfter, 18)} TDGT`,
        `tx=${transferTx.hash}`
      ].join(" | ")
    );
  }

  console.log("");
  console.log("Next step for each demo wallet:");
  console.log("1. Connect the wallet on Sepolia.");
  console.log(
    `2. Call delegate(<your_address>) on the token ${token.target} or use Tally if supported.`
  );
  console.log("3. Vote from distinct wallets to show real DAO participation.");
}

await main();
