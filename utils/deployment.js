import fs from "node:fs";
import path from "node:path";

const DATA_DIR = path.join(process.cwd(), "governance-data");

function ensureDataDir() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function writeJson(filePath, data) {
  ensureDataDir();
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

export function getDeploymentFile(chainId) {
  return path.join(DATA_DIR, `deployment-${chainId}.json`);
}

export function getProposalFile(chainId) {
  return path.join(DATA_DIR, `proposal-${chainId}.json`);
}

export function writeDeployment(chainId, data) {
  writeJson(getDeploymentFile(chainId), data);
}

export function readDeployment(chainId) {
  const filePath = getDeploymentFile(chainId);

  if (!fs.existsSync(filePath)) {
    throw new Error(
      `Deployment file not found for chain ${chainId}. Run the deploy script first.`
    );
  }

  return readJson(filePath);
}

export function writeProposal(chainId, data) {
  writeJson(getProposalFile(chainId), data);
}

export function readProposal(chainId) {
  const filePath = getProposalFile(chainId);

  if (!fs.existsSync(filePath)) {
    throw new Error(
      `Proposal file not found for chain ${chainId}. Run the propose script first.`
    );
  }

  return readJson(filePath);
}
