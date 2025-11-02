import Web3 from 'web3';
import type { ContractAbi } from 'web3';
import { Contract } from 'web3-eth-contract';
import GrievanceSystemJSON from '../artifacts/contracts/GrievanceSystem.sol/GrievanceSystem.json';

const GrievanceSystemABI = GrievanceSystemJSON.abi as ContractAbi;

class BlockchainService {
    private web3: Web3;
    private contract: Contract<typeof GrievanceSystemABI>;
    
    constructor() {
        // Initialize Web3 with your Ethereum node URL (e.g., Infura)
        const providerUrl = process.env.ETHEREUM_NODE_URL || 'http://localhost:8545';
        this.web3 = new Web3(new Web3.providers.HttpProvider(providerUrl));
        
        // Initialize the contract if address is available
        const contractAddress = process.env.GRIEVANCE_CONTRACT_ADDRESS;
        if (contractAddress) {
            this.contract = new this.web3.eth.Contract(
                GrievanceSystemABI,
                contractAddress
            );
        }
    }
    
    async submitGrievance(grievanceHash: string, fromAddress: string) {
        if (!this.contract) {
            console.warn('Contract not initialized, skipping blockchain submission');
            return null;
        }
        try {
            const result = await this.contract.methods.submitGrievance(grievanceHash)
                .send({ from: fromAddress });
            return result;
        } catch (error) {
            console.error('Error submitting grievance to blockchain:', error);
            throw error;
        }
    }
    
    async updateGrievanceStatus(grievanceId: number, newStatus: string, officialAddress: string) {
        try {
            const result = await this.contract.methods.updateGrievanceStatus(grievanceId, newStatus)
                .send({ from: officialAddress });
            return result;
        } catch (error) {
            console.error('Error updating grievance status on blockchain:', error);
            throw error;
        }
    }
    
    async getGrievance(grievanceId: number) {
        try {
            const grievance = await this.contract.methods.getGrievance(grievanceId).call();
            return grievance;
        } catch (error) {
            console.error('Error fetching grievance from blockchain:', error);
            throw error;
        }
    }
    
    async resolveGrievance(grievanceId: number, officialAddress: string) {
        try {
            const result = await this.contract.methods.resolveGrievance(grievanceId)
                .send({ from: officialAddress });
            return result;
        } catch (error) {
            console.error('Error resolving grievance on blockchain:', error);
            throw error;
        }
    }
    
    async addOfficial(officialAddress: string, ownerAddress: string) {
        try {
            const result = await this.contract.methods.addOfficial(officialAddress)
                .send({ from: ownerAddress });
            return result;
        } catch (error) {
            console.error('Error adding official to blockchain:', error);
            throw error;
        }
    }
    
    async isOfficial(address: string) {
        try {
            const result = await this.contract.methods.officials(address).call();
            return result;
        } catch (error) {
            console.error('Error checking official status on blockchain:', error);
            throw error;
        }
    }

    async uploadVerification(
        grievanceId: string,
        verificationHash: string,
        verificationType: 'owner' | 'community' | 'auto',
        fromAddress: string
    ) {
        if (!this.contract) {
            console.warn('Contract not initialized, skipping blockchain verification upload');
            return null;
        }

        try {
            const result = await this.contract.methods
                .submitVerification(grievanceId, verificationHash, verificationType)
                .send({ from: fromAddress });
            
            return {
                transactionHash: result.transactionHash,
                blockNumber: result.blockNumber.toString()
            };
        } catch (error) {
            console.error('Error uploading verification to blockchain:', error);
            throw error;
        }
    }

    async getVerification(verificationId: string) {
        try {
            const verification = await this.contract.methods.getVerification(verificationId).call();
            return verification;
        } catch (error) {
            console.error('Error fetching verification from blockchain:', error);
            throw error;
        }
    }

    async getGrievanceVerifications(grievanceId: string) {
        try {
            const verifications = await this.contract.methods.getGrievanceVerifications(grievanceId).call();
            return verifications;
        } catch (error) {
            console.error('Error fetching grievance verifications from blockchain:', error);
            throw error;
        }
    }
}

export const blockchainService = new BlockchainService();