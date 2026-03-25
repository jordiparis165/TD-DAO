export const DAO_CONFIG = {
  tokenName: "TD Governance Token",
  tokenSymbol: "TDGT",
  governorName: "TD DAO Governor",
  initialSupply: "1000000",
  votingDelay: 1,
  votingPeriod: 20,
  proposalThreshold: "0",
  quorumPercentage: 4,
  timelockMinDelaySeconds: 60,
  initialBoxValue: 0,
  defaultProposalValue: 77,
  defaultProposalDescription: "Proposal #1: store 77 in the Box contract"
};

export const PROPOSAL_STATES = [
  "Pending",
  "Active",
  "Canceled",
  "Defeated",
  "Succeeded",
  "Queued",
  "Expired",
  "Executed"
];
