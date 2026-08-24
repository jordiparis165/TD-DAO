import { expect } from "chai";
import { network } from "hardhat";
import { ethers } from "ethers";
import { DAO_CONFIG } from "../utils/constants.js";

async function deployGovernanceFixture() {
  const connection = await network.connect();
  const { ethers: hhEthers, networkHelpers } = connection;
  const [deployer, alice, bob] = await hhEthers.getSigners();

  const initialSupply = ethers.parseUnits(DAO_CONFIG.initialSupply, 18);
  const aliceAmount = ethers.parseUnits("100000", 18);
  const bobAmount = ethers.parseUnits("50000", 18);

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
    0n,
    DAO_CONFIG.quorumPercentage
  ]);
  await governor.waitForDeployment();

  const box = await hhEthers.deployContract("Box", [
    DAO_CONFIG.initialBoxValue,
    deployer.address
  ]);
  await box.waitForDeployment();

  await (await token.transfer(alice.address, aliceAmount)).wait();
  await (await token.transfer(bob.address, bobAmount)).wait();

  await (await token.delegate(deployer.address)).wait();
  await (await token.connect(alice).delegate(alice.address)).wait();
  await (await token.connect(bob).delegate(bob.address)).wait();

  const proposerRole = await timelock.PROPOSER_ROLE();
  const executorRole = await timelock.EXECUTOR_ROLE();
  const cancellerRole = await timelock.CANCELLER_ROLE();
  const defaultAdminRole = await timelock.DEFAULT_ADMIN_ROLE();

  await (await box.transferOwnership(timelock.target)).wait();
  await (await timelock.grantRole(proposerRole, governor.target)).wait();
  await (await timelock.grantRole(cancellerRole, governor.target)).wait();
  await (await timelock.grantRole(executorRole, ethers.ZeroAddress)).wait();
  await (await timelock.renounceRole(defaultAdminRole, deployer.address)).wait();

  return {
    hhEthers,
    networkHelpers,
    deployer,
    alice,
    bob,
    token,
    timelock,
    governor,
    box
  };
}

describe("TD DAO governance flow", function () {
  // The first EDR-backed fixture can be slow to initialize on Windows runners.
  this.timeout(120000);

  it("tracks delegated voting power correctly", async function () {
    const { networkHelpers, token, deployer, alice, bob } = await (
      await network.connect()
    ).networkHelpers.loadFixture(deployGovernanceFixture);

    expect(await token.getVotes(deployer.address)).to.equal(
      ethers.parseUnits("850000", 18)
    );
    expect(await token.getVotes(alice.address)).to.equal(
      ethers.parseUnits("100000", 18)
    );
    expect(await token.getVotes(bob.address)).to.equal(
      ethers.parseUnits("50000", 18)
    );

    await networkHelpers.mine();
  });

  it("prevents direct updates once Box ownership is moved to the timelock", async function () {
    const { box, deployer } = await (
      await network.connect()
    ).networkHelpers.loadFixture(deployGovernanceFixture);

    await expect(box.connect(deployer).store(42))
      .to.be.revertedWithCustomError(box, "OwnableUnauthorizedAccount")
      .withArgs(deployer.address);
  });

  it("executes a full proposal lifecycle", async function () {
    const { networkHelpers, deployer, alice, governor, box } = await (
      await network.connect()
    ).networkHelpers.loadFixture(deployGovernanceFixture);

    const newValue = 77n;
    const description = "Proposal #1: store 77 in the Box contract";
    const targets = [box.target];
    const values = [0n];
    const calldatas = [box.interface.encodeFunctionData("store", [newValue])];
    const descriptionHash = ethers.id(description);

    const proposeTx = await governor
      .connect(deployer)
      .propose(targets, values, calldatas, description);
    await proposeTx.wait();

    const proposalId = await governor.hashProposal(
      targets,
      values,
      calldatas,
      descriptionHash
    );

    await networkHelpers.mine(DAO_CONFIG.votingDelay + 1);

    await (await governor.connect(deployer).castVote(proposalId, 1)).wait();
    await (await governor.connect(alice).castVote(proposalId, 1)).wait();

    await networkHelpers.mine(DAO_CONFIG.votingPeriod + 1);

    expect(await governor.state(proposalId)).to.equal(4n);

    await (
      await governor.queue(targets, values, calldatas, descriptionHash)
    ).wait();

    expect(await governor.state(proposalId)).to.equal(5n);

    const eta = await governor.proposalEta(proposalId);
    await networkHelpers.time.increaseTo(Number(eta) + 1);
    await networkHelpers.mine();

    await (
      await governor.execute(targets, values, calldatas, descriptionHash)
    ).wait();

    expect(await governor.state(proposalId)).to.equal(7n);
    expect(await box.retrieve()).to.equal(newValue);
  });

  it("defeats a proposal when the quorum is reached but votes are against", async function () {
    const { networkHelpers, deployer, bob, governor, box } = await (
      await network.connect()
    ).networkHelpers.loadFixture(deployGovernanceFixture);

    const newValue = 99n;
    const description = "Proposal #2: attempt to store 99 in the Box contract";
    const targets = [box.target];
    const values = [0n];
    const calldatas = [box.interface.encodeFunctionData("store", [newValue])];
    const descriptionHash = ethers.id(description);

    await (
      await governor
        .connect(deployer)
        .propose(targets, values, calldatas, description)
    ).wait();

    const proposalId = await governor.hashProposal(
      targets,
      values,
      calldatas,
      descriptionHash
    );

    await networkHelpers.mine(DAO_CONFIG.votingDelay + 1);

    await (await governor.connect(bob).castVote(proposalId, 0)).wait();

    await networkHelpers.mine(DAO_CONFIG.votingPeriod + 1);

    const [againstVotes, forVotes, abstainVotes] = await governor.proposalVotes(
      proposalId
    );

    expect(againstVotes).to.equal(ethers.parseUnits("50000", 18));
    expect(forVotes).to.equal(0n);
    expect(abstainVotes).to.equal(0n);
    expect(await governor.state(proposalId)).to.equal(3n);

    await expect(
      governor.queue(targets, values, calldatas, descriptionHash)
    ).to.be.revertedWithCustomError(governor, "GovernorUnexpectedProposalState");
  });
});
