# Sepolia DAO — end-to-end on-chain governance

A fully exercised EVM governance system built with Solidity, OpenZeppelin Governor, ERC20Votes and TimelockController. The contracts are deployed on Sepolia and a proposal has completed the entire lifecycle from creation through execution.

## Architecture

```text
GovernanceToken (ERC20Votes)
          │ voting power
          ▼
   TDDaoGovernor ── schedules/executes ──► TDDaoTimelock
                                                │ owns
                                                ▼
                                               Box
```

The deployment enforces three useful invariants:

- token balances do not become voting power until delegated;
- `Box` cannot be changed directly after ownership is transferred to the timelock;
- a state change must pass proposal, voting, quorum, queue and timelock execution.

## Live Sepolia deployment

| Component | Address |
| --- | --- |
| Deployer / disclosed wallet | [`0xA2A4…40EE`](https://sepolia.etherscan.io/address/0xA2A4Ef75b3a49fCbfB1f588cC538DD4A7d5540EE) |
| GovernanceToken | [`0x6B9a…F9f`](https://sepolia.etherscan.io/address/0x6B9a7386c1099ff3aBfFd1bd7FAA562dDa52AF9f) |
| TDDaoTimelock | [`0x43Cc…45c`](https://sepolia.etherscan.io/address/0x43Cc06AF6AA1C913572E7d4e80DBef02f639745c) |
| TDDaoGovernor | [`0x91e8…6c0`](https://sepolia.etherscan.io/address/0x91e82E73f2b21AB122dc486fb9aB8406680A76c0) |
| Box | [`0xeF6C…839`](https://sepolia.etherscan.io/address/0xeF6C1d1e42FfE5F73fE2F8ebf22bDCb7eec69839) |

The executed proposal set `Box` to `77`. Its creation transaction is [verifiable on Sepolia](https://sepolia.etherscan.io/tx/0xe723247d6fa3e13c2806fff56d1122d856162a3fc36aa761b97d7c78623ba768), while the full proposal data is committed in [`governance-data/proposal-11155111.json`](governance-data/proposal-11155111.json).

An additional [wallet-ownership proof](https://sepolia.etherscan.io/tx/0x64f4de1898468a6225d4c380bccc052abd3aa93f0c78b726d6974a9f920d10a3) binds the deployer address to GitHub handle `jordiparis165`. The calldata contains an EIP-191 signature and can be independently checked with `npm run verify:wallet-proof:sepolia`.

## Governance parameters

| Parameter | Demo value |
| --- | ---: |
| Initial supply | 1,000,000 TDGT |
| Voting delay | 1 block |
| Voting period | 20 blocks |
| Quorum | 4% |
| Proposal threshold | 0 TDGT |
| Timelock delay | 60 seconds |

These deliberately short values make the full lifecycle practical on a testnet. They are not recommended production parameters: a production deployment should model voter participation, reaction time, proposer incentives and emergency procedures before choosing them.

## Tests

The Mocha integration suite checks:

1. delegated voting-power accounting;
2. rejection of direct `Box` mutations;
3. successful proposal → vote → queue → execute lifecycle;
4. defeat of a proposal when quorum is reached but votes are against it.

```bash
npm ci
npm test
```

## Sepolia workflow

Create a `.env` file (never commit it):

```dotenv
SEPOLIA_RPC_URL=https://your-sepolia-rpc
SEPOLIA_PRIVATE_KEY=0x...
ETHERSCAN_API_KEY=...
```

Then run:

```bash
npm run deploy:sepolia
npm run propose:sepolia
npm run vote:sepolia
npm run execute:sepolia
npm run verify:wallet-proof:sepolia
```

Deployment addresses and proposal artifacts are written under `governance-data/`, making the off-chain workflow reproducible and the on-chain outcome auditable.

## Security notes

- Administrative ownership of `Box` is transferred to the timelock.
- The governor receives proposer and canceller roles; execution is permissionless.
- The deployer renounces the timelock admin role after setup.
- Private keys and RPC credentials are loaded from ignored environment files.
- Tests cover both successful and defeated proposals, rather than only the happy path.

For a production system, further work should include invariant/fuzz testing, monitoring, a carefully designed guardian or emergency path, parameter governance, formal threat modelling and independent audit.
