import { InferModel } from 'drizzle-orm';
import { users, grievances, blockchainRecords, escalationHistory, verifications } from './schema';

// Define types for CRUD operations
export type User = InferModel<typeof users>;
export type NewUser = InferModel<typeof users, 'insert'>;

export type Grievance = InferModel<typeof grievances>;
export type NewGrievance = InferModel<typeof grievances, 'insert'>;

export type BlockchainRecord = InferModel<typeof blockchainRecords>;
export type NewBlockchainRecord = InferModel<typeof blockchainRecords, 'insert'>;

export type EscalationRecord = InferModel<typeof escalationHistory>;
export type NewEscalationRecord = InferModel<typeof escalationHistory, 'insert'>;

export type Verification = InferModel<typeof verifications>;
export type NewVerification = InferModel<typeof verifications, 'insert'>;