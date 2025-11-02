# Blockchain Integration Setup

## Prerequisites
1. Node.js and npm installed
2. Metamask or other Ethereum wallet with Sepolia ETH
3. Alchemy or Infura API key

## Setup Steps

1. Copy environment configuration:
```bash
cp .env.example .env
```

2. Configure your .env file:
- Get an API key from Alchemy/Infura
- Add your wallet's private key (the wallet that will deploy the contract)
- Update ETHEREUM_NODE_URL with your API endpoint

3. Deploy the smart contract:
```bash
# Compile contracts
npx hardhat compile

# Deploy to Sepolia testnet
npx hardhat run scripts/deploy.ts --network sepolia
```

4. After deployment:
- The contract address will be saved to blockchain.json in both server and client directories
- Update your .env file with the deployed contract address (GRIEVANCE_CONTRACT_ADDRESS)

## Smart Contract Features

The GrievanceSystem contract provides:
- Grievance submission with IPFS hashes for data and evidence
- Status updates and resolution tracking
- Official management for authorities
- Event emission for all major actions

## Integration Points

The system integrates with the blockchain in two cases:
1. When a grievance is verified by the original submitter
2. When a grievance receives 5 community verification votes

In both cases:
- The grievance data is hashed and stored on-chain
- The transaction is recorded in the local database
- The grievance status is updated to "resolved"

## Testing

Test the integration using the community verification endpoint:
```bash
# Submit a test grievance
curl -X POST http://localhost:5003/api/grievances \
  -H "Content-Type: application/json" \
  -d '{"title":"Test","description":"Test","category":"Other","villageName":"Test"}'

# Submit verification votes
curl -X POST http://localhost:5003/api/grievances/:id/community-vote \
  -H "Content-Type: application/json" \
  -d '{"voteType":"verify"}'
```

## Blockchain Records

Each verification creates a blockchain record with:
- Transaction hash
- Block number
- Event type (GRIEVANCE_VERIFIED)
- Verification method (owner_verified or community_verified)
- Vote counts and timestamp

The records can be queried using the API endpoint:
GET /api/grievances/:id/blockchain-records