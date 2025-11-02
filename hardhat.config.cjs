// CommonJS Hardhat config for ESM project (package.json "type": "module").
// This mirrors the TypeScript config in `hardhat.config.ts` but is a true
// CommonJS module so Hardhat can load it when the project is ESM.
const dotenv = require('dotenv');
dotenv.config();

// Load the minimal Hardhat ethers plugin (we avoid requiring the full toolbox
// to prevent pulling in many dev dependencies not needed for deployment).
require('@nomicfoundation/hardhat-ethers');

module.exports = {
  solidity: {
    version: '0.8.19',
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
  },
  networks: {
    sepolia: {
      url: process.env.SEPOLIA_URL || '',
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
      chainId: 11155111,
      type: 'http',
    },
  },
};
