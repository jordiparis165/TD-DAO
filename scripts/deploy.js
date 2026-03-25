import { network } from "hardhat";
import { ethers } from "ethers";
import { DAO_CONFIG } from "../utils/constants.js";
import { writeDeployment } from "../utils/deployment.js";

async function main() {
  const { ethers: hhEthers } = await network.connect();
  const [deployer] = await hhEthers.getSigners();
  const chainId = Number((await hhEthers.provider.getNetwork()).chainId);
  const networkName = process.env.HARDHAT_NETWORK ?? `chain-${chainId}`;

  const initialSupply = ethers.parseUnits(DAO_CONFIG.initialSupply, 18);
  const proposalThreshold = ethers.parseUnits(
    DAO_CONFIG.proposalThreshold,
    18
  );

  const token = await hhEthers.deployContract("GovernanceToken", [
    DAO_CONFIG.tokenName,
    DAO_CONFIG.tokenSymbol,
    deployer.address,
    initialSupply
  ]);
  await token.waitForDeployment();

  const timelock = await hhEthers.deployContract("TDDaoTimelock", [
    DAO_CONFIG.timelockMinDelaySeconds,
    [],
    [],
    deployer.address
  ]);
  await timelock.waitForDeployment();

  const governor = await hhEthers.deployContract("TDDaoGovernor", [
    DAO_CONFIG.governorName,
    token.target,
    timelock.target,
    DAO_CONFIG.votingDelay,
    DAO_CONFIG.votingPeriod,
    proposalThreshold,
    DAO_CONFIG.quorumPercentage
  ]);
  await governor.waitForDeployment();

  const box = await hhEthers.deployContract("Box", [
    DAO_CONFIG.initialBoxValue,
    deployer.address
  ]);
  await box.waitForDeployment();

  const proposerRole = await timelock.PROPOSER_ROLE();
  const executorRole = await timelock.EXECUTOR_ROLE();
  const cancellerRole = await timelock.CANCELLER_ROLE();
  const defaultAdminRole = await timelock.DEFAULT_ADMIN_ROLE();

  await (await token.delegate(deployer.address)).wait();
  await (await box.transferOwnership(timelock.target)).wait();
  await (await timelock.grantRole(proposerRole, governor.target)).wait();
  await (await timelock.grantRole(cancellerRole, governor.target)).wait();
  await (await timelock.grantRole(executorRole, ethers.ZeroAddress)).wait();
  await (await timelock.renounceRole(defaultAdminRole, deployer.address)).wait();

  const deployment = {
    network: networkName,
    chainId,
    deployer: deployer.address,
    config: DAO_CONFIG,
    contracts: {
      governanceToken: token.target,
      timelock: timelock.target,
      governor: governor.target,
      box: box.target
    }
  };

  writeDeployment(chainId, deployment);

  console.log(`Network: ${networkName} (${chainId})`);
  console.log(`GovernanceToken: ${token.target}`);
  console.log(`Timelock:        ${timelock.target}`);
  console.log(`Governor:        ${governor.target}`);
  console.log(`Box:             ${box.target}`);
  console.log(`Deployment file: governance-data/deployment-${chainId}.json`);
}

await main();
