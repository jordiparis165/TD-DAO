import { network } from "hardhat";
import { getStateLabel, parseCliArgs } from "../utils/governance.js";
import { readDeployment, readProposal } from "../utils/deployment.js";

async function main() {
  const args = parseCliArgs();
  const { ethers: hhEthers } = await network.connect();
  const [voter] = await hhEthers.getSigners();
  const chainId = Number((await hhEthers.provider.getNetwork()).chainId);
  const deployment = readDeployment(chainId);
  const savedProposal = readProposal(chainId);

  const governor = await hhEthers.getContractAt(
    "TDDaoGovernor",
    deployment.contracts.governor
  );

  const proposalId = BigInt(
    args.proposal ?? process.env.VOTE_PROPOSAL_ID ?? savedProposal.proposalId
  );
  const support = Number(args.support ?? process.env.VOTE_SUPPORT ?? 1);
  const reason =
    args.reason ??
    process.env.VOTE_REASON ??
    "The proposal improves the DAO demo flow";
  const state = await governor.state(proposalId);

  console.log(`Current state: ${getStateLabel(state)}`);

  const tx = await governor.castVoteWithReason(proposalId, support, reason);
  const receipt = await tx.wait();
  const [againstVotes, forVotes, abstainVotes] = await governor.proposalVotes(
    proposalId
  );

  console.log(`Vote cast by:   ${voter.address}`);
  console.log(`Transaction:    ${receipt.hash}`);
  console.log(`Against votes:  ${againstVotes}`);
  console.log(`For votes:      ${forVotes}`);
  console.log(`Abstain votes:  ${abstainVotes}`);
}

await main();
