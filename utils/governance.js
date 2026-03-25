import { DAO_CONFIG, PROPOSAL_STATES } from "./constants.js";

export function parseCliArgs(argv = process.argv.slice(2)) {
  const result = {};

  for (let index = 0; index < argv.length; index += 1) {
    const current = argv[index];

    if (!current.startsWith("--")) {
      continue;
    }

    const key = current.slice(2);
    const next = argv[index + 1];

    if (!next || next.startsWith("--")) {
      result[key] = true;
      continue;
    }

    result[key] = next;
    index += 1;
  }

  return result;
}

export function buildBoxProposal(box, newValue, description) {
  return {
    targets: [box.target],
    values: [0n],
    calldatas: [box.interface.encodeFunctionData("store", [newValue])],
    description
  };
}

export function getStateLabel(state) {
  const numericState = Number(state);
  return PROPOSAL_STATES[numericState] ?? `Unknown(${numericState})`;
}

export function getProposalInputFromArgs(args) {
  const newValue = BigInt(
    args.value ?? process.env.PROPOSAL_VALUE ?? DAO_CONFIG.defaultProposalValue
  );
  const description =
    args.description ??
    process.env.PROPOSAL_DESCRIPTION ??
    DAO_CONFIG.defaultProposalDescription;

  return { newValue, description };
}
