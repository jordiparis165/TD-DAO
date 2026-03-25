import hre, { network } from "hardhat";
import { ethers } from "ethers";
import { verifyContract } from "@nomicfoundation/hardhat-verify/verify";
import { DAO_CONFIG } from "../utils/constants.js";
import { readDeployment } from "../utils/deployment.js";

async function verifyWithProvider(address, constructorArgs, provider, label) {
  try {
    await verifyContract(
      {
        address,
        constructorArgs,
        provider
      },
      hre
    );
    console.log(`${label}: verified on ${provider}`);
  } catch (error) {
    console.log(`${label}: ${provider} verification skipped`);
    console.log(error.message);
  }
}

async function main() {
  const { ethers: hhEthers } = await network.connect();
  const chainId = Number((await hhEthers.provider.getNetwork()).chainId);
  const deployment = readDeployment(chainId);
  const initialSupply = ethers.parseUnits(DAO_CONFIG.initialSupply, 18);
  const proposalThreshold = ethers.parseUnits(
    DAO_CONFIG.proposalThreshold,
    18
  );

  const constructorArgsByContract = [
    {
      label: "GovernanceToken",
      address: deployment.contracts.governanceToken,
      args: [
        DAO_CONFIG.tokenName,
        DAO_CONFIG.tokenSymbol,
        deployment.deployer,
        initialSupply
      ]
    },
    {
      label: "TDDaoTimelock",
      address: deployment.contracts.timelock,
      args: [DAO_CONFIG.timelockMinDelaySeconds, [], [], deployment.deployer]
    },
    {
      label: "TDDaoGovernor",
      address: deployment.contracts.governor,
      args: [
        DAO_CONFIG.governorName,
        deployment.contracts.governanceToken,
        deployment.contracts.timelock,
        DAO_CONFIG.votingDelay,
        DAO_CONFIG.votingPeriod,
        proposalThreshold,
        DAO_CONFIG.quorumPercentage
      ]
    },
    {
      label: "Box",
      address: deployment.contracts.box,
      args: [DAO_CONFIG.initialBoxValue, deployment.deployer]
    }
  ];

  for (const contractData of constructorArgsByContract) {
    await verifyWithProvider(
      contractData.address,
      contractData.args,
      "etherscan",
      contractData.label
    );
    await verifyWithProvider(
      contractData.address,
      contractData.args,
      "blockscout",
      contractData.label
    );
  }
}

await main();
