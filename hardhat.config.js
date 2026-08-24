import { defineConfig } from "hardhat/config";
import hardhatToolboxMochaEthers from "@nomicfoundation/hardhat-toolbox-mocha-ethers";
import { getEnv } from "./utils/env.js";

const sepoliaRpcUrl = getEnv("SEPOLIA_RPC_URL");
const privateKey = getEnv("SEPOLIA_PRIVATE_KEY");
const etherscanApiKey = getEnv("ETHERSCAN_API_KEY");

export default defineConfig({
  plugins: [hardhatToolboxMochaEthers],
  solidity: {
    version: "0.8.28",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200
      }
    }
  },
  networks: {
    hardhat: {
      type: "edr-simulated",
      chainType: "l1",
      chainId: 31337
    },
    ...(sepoliaRpcUrl
      ? {
          sepolia: {
            type: "http",
            chainType: "l1",
            url: sepoliaRpcUrl,
            accounts: privateKey ? [privateKey] : []
          }
        }
      : {})
  },
  verify: {
    etherscan: {
      apiKey: etherscanApiKey
    }
  }
});
