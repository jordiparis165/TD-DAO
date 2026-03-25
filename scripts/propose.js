import { network } from "hardhat";
import { ethers } from "ethers";
import { buildBoxProposal, getProposalInputFromArgs, parseCliArgs } from "../utils/governance.js";
import { readDeployment, writeProposal } from "../utils/deployment.js";

async function main() {
  const args = parseCliArgs();
  const { ethers: hhEthers } = await network.connect();
  const [proposer] = await hhEthers.getSigners();
  const chainId = Number((await hhEthers.provider.getNetwork()).chainId);
  const deployment = readDeployment(chainId);

  const governor = await hhEthers.getContractAt(
    "TDDaoGovernor",
    deployment.contracts.governor
  );
  const box = await hhEthers.getContractAt("Box", deployment.contracts.box);

  const { newValue, description } = getProposalInputFromArgs(args);
  const proposal = buildBoxProposal(box, newValue, description);

  const tx = await governor.propose(
    proposal.targets,
    proposal.values,
    proposal.calldatas,
    proposal.description
  );
  const receipt = await tx.wait();
  const descriptionHash = ethers.id(proposal.description);
  const proposalId = await governor.hashProposal(
    proposal.targets,
    proposal.values,
    proposal.calldatas,
    descriptionHash
  );

  const proposalData = {
    chainId,
    proposer: proposer.address,
    proposalId: proposalId.toString(),
    newValue: newValue.toString(),
    description: proposal.description,
    descriptionHash,
    targets: proposal.targets,
    values: proposal.values.map((value) => value.toString()),
    calldatas: proposal.calldatas,
    transactionHash: receipt.hash,
    snapshot: (await governor.proposalSnapshot(proposalId)).toString(),
    deadline: (await governor.proposalDeadline(proposalId)).toString()
  };

  writeProposal(chainId, proposalData);

  console.log(`Proposal created: ${proposalId}`);
  console.log(`Snapshot block/timepoint: ${proposalData.snapshot}`);
  console.log(`Deadline block/timepoint: ${proposalData.deadline}`);
  console.log(`Proposal file: governance-data/proposal-${chainId}.json`);
}

await main();
