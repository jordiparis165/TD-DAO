import { network } from "hardhat";
import { getStateLabel } from "../utils/governance.js";
import { readDeployment, readProposal } from "../utils/deployment.js";

function sleep(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

async function waitForEta(ethers, eta) {
  const latestBlock = await ethers.provider.getBlock("latest");
  const now = latestBlock?.timestamp ?? Math.floor(Date.now() / 1000);
  const waitSeconds = Number(eta) - now + 1;

  if (waitSeconds > 0) {
    console.log(`Waiting ${waitSeconds}s for timelock delay...`);
    await sleep(waitSeconds * 1000);
  }
}

async function main() {
  const connection = await network.connect();
  const { ethers: hhEthers, networkHelpers } = connection;
  const chainId = Number((await hhEthers.provider.getNetwork()).chainId);
  const isLocalNetwork = chainId === 31337;
  const deployment = readDeployment(chainId);
  const proposal = readProposal(chainId);

  const governor = await hhEthers.getContractAt(
    "TDDaoGovernor",
    deployment.contracts.governor
  );
  const box = await hhEthers.getContractAt("Box", deployment.contracts.box);

  const proposalId = BigInt(proposal.proposalId);
  let state = await governor.state(proposalId);

  console.log(`Current state: ${getStateLabel(state)}`);

  if (Number(state) === 4) {
    const queueTx = await governor.queue(
      proposal.targets,
      proposal.values.map((value) => BigInt(value)),
      proposal.calldatas,
      proposal.descriptionHash
    );
    await queueTx.wait();
    state = await governor.state(proposalId);
    console.log(`Queued proposal. New state: ${getStateLabel(state)}`);
  }

  if (Number(state) !== 5) {
    throw new Error(
      `Proposal must be in Queued state before execution. Current state: ${getStateLabel(state)}`
    );
  }

  const eta = await governor.proposalEta(proposalId);

  if (isLocalNetwork) {
    await networkHelpers.time.increaseTo(Number(eta) + 1);
    await networkHelpers.mine();
  } else {
    await waitForEta(hhEthers, eta);
  }

  const executeTx = await governor.execute(
    proposal.targets,
    proposal.values.map((value) => BigInt(value)),
    proposal.calldatas,
    proposal.descriptionHash
  );
  await executeTx.wait();

  console.log(`Executed proposal ${proposalId}`);
  console.log(`Box value is now: ${await box.retrieve()}`);
}

await main();
