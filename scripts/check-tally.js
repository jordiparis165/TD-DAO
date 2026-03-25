import { network } from "hardhat";
import { readDeployment } from "../utils/deployment.js";

async function main() {
  const { ethers } = await network.connect();
  const chainId = Number((await ethers.provider.getNetwork()).chainId);
  const deployment = readDeployment(chainId);

  const governor = await ethers.getContractAt(
    "TDDaoGovernor",
    deployment.contracts.governor
  );
  const token = await ethers.getContractAt(
    "GovernanceToken",
    deployment.contracts.governanceToken
  );
  const timelock = await ethers.getContractAt(
    "TDDaoTimelock",
    deployment.contracts.timelock
  );

  const report = {
    chainId,
    governor: {
      address: governor.target,
      name: await governor.name(),
      votingDelay: (await governor.votingDelay()).toString(),
      votingPeriod: (await governor.votingPeriod()).toString(),
      proposalThreshold: (await governor.proposalThreshold()).toString(),
      quorumNumerator: (await governor.quorumNumerator()).toString(),
      quorumDenominator: (await governor.quorumDenominator()).toString(),
      clockMode: await governor.CLOCK_MODE(),
      timelock: await governor.timelock()
    },
    token: {
      address: token.target,
      name: await token.name(),
      symbol: await token.symbol(),
      decimals: (await token.decimals()).toString(),
      totalSupply: (await token.totalSupply()).toString(),
      clockMode: await token.CLOCK_MODE()
    },
    timelock: {
      address: timelock.target,
      minDelay: (await timelock.getMinDelay()).toString()
    }
  };

  console.log(JSON.stringify(report, null, 2));
}

await main();
