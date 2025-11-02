import {
  users,
  grievances,
  verifications,
  blockchainRecords,
  escalationHistory,
} from "../shared/schema";

import {
  type User,
  type NewUser,
  type Grievance,
  type NewGrievance,
  type BlockchainRecord,
  type NewBlockchainRecord,
  type EscalationRecord,
  type NewEscalationRecord,
  type Verification,
  type NewVerification,
} from "../shared/types";

import { db } from "./db";
import { eq, and, desc, or, lt, gt, isNull } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: NewUser): Promise<User>;
  
  getAllGrievances(): Promise<Grievance[]>;
  getGrievance(id: string): Promise<Grievance | undefined>;
  getGrievancesByUser(userId: string): Promise<Grievance[]>;
  getAssignedGrievances(officerId: string): Promise<Grievance[]>;
  createGrievance(grievance: {
    title: string;
    description: string;
    category: string;
    villageName: string;
    evidenceFiles?: string[];
    voiceRecordingUrl?: string | null;
    resolutionEvidence?: string[];
  }, userId: string, fullName: string, mobileNumber: string): Promise<Grievance>;
  updateGrievanceStatus(id: string, status: string, updates?: Partial<Grievance>): Promise<Grievance | undefined>;
  acceptGrievance(id: string, officerId: string, resolutionTimeline: number): Promise<Grievance | undefined>;
  
  createVerification(data: {
    grievanceId: string;
    verificationType: "verify" | "dispute";
    status: "verified" | "disputed";
    comments?: string | null;
    evidenceFiles?: string[];
  }, userId: string): Promise<Verification>;
  getVerificationsByGrievance(grievanceId: string): Promise<Verification[]>;
  
  createBlockchainRecord(record: NewBlockchainRecord): Promise<BlockchainRecord>;
  getBlockchainRecordsByGrievance(grievanceId: string): Promise<BlockchainRecord[]>;
  
  // Community Verification & User Satisfaction
  submitUserSatisfaction(grievanceId: string, satisfaction: "satisfied" | "not_satisfied"): Promise<Grievance | undefined>;
  submitCommunityVote(grievanceId: string, voteType: "verify" | "dispute", userId: string, comments?: string): Promise<Grievance | undefined>;
  getPendingVerificationGrievances(): Promise<Grievance[]>;
  
  // Escalation Management
  escalateGrievance(grievanceId: string, reason: string, officerId?: string): Promise<Grievance | undefined>;
  createEscalationHistory(history: NewEscalationRecord): Promise<EscalationRecord>;
  getEscalationHistory(grievanceId: string): Promise<EscalationRecord[]>;
  cannotResolve(grievanceId: string, reason: string, officerId: string): Promise<Grievance | undefined>;
  
  // Admin Panel
  getDisputedGrievances(): Promise<Grievance[]>;
  getOverdueGrievances(): Promise<Grievance[]>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: NewUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async getAllGrievances(): Promise<Grievance[]> {
    return await db.select().from(grievances).orderBy(desc(grievances.createdAt));
  }

  async getGrievance(id: string): Promise<Grievance | undefined> {
    const [grievance] = await db.select().from(grievances).where(eq(grievances.id, id));
    return grievance || undefined;
  }

  async getGrievancesByUser(userId: string): Promise<Grievance[]> {
    return await db
      .select()
      .from(grievances)
      .where(eq(grievances.userId, userId))
      .orderBy(desc(grievances.createdAt));
  }

  async getAssignedGrievances(officerId: string): Promise<Grievance[]> {
    return await db
      .select()
      .from(grievances)
      .where(eq(grievances.assignedTo, officerId))
      .orderBy(desc(grievances.createdAt));
  }

  async createGrievance(
    grievance: {
      title: string;
      description: string;
      category: string;
      villageName: string;
      evidenceFiles?: string[];
      voiceRecordingUrl?: string | null;
      resolutionEvidence?: string[];
    },
    userId: string,
    fullName: string,
    mobileNumber: string
  ): Promise<Grievance> {
    // Prefer an explicitly provided userId (for authenticated submissions). If provided
    // and exists, use that user. Otherwise, fall back to username lookup by mobileNumber
    // and create a new user when needed.
    let user;
    if (userId) {
      user = await this.getUser(userId);
    }

    if (!user) {
      user = await this.getUserByUsername(mobileNumber);
    }

    if (!user) {
      // Normalize username to the provided mobile number string
      user = await this.createUser({
        username: mobileNumber,
        password: "temp",
        fullName,
        mobileNumber,
        email: null,
        villageName: grievance.villageName,
        role: "citizen",
      });
    }

    const grievanceNumber = `GR${new Date().getFullYear()}${String(Math.floor(Math.random() * 100000)).padStart(5, '0')}`;

    // Set acceptance deadline (24 hours from now)
    const acceptBy = new Date();
    acceptBy.setDate(acceptBy.getDate() + 1);

    // Ensure arrays are properly handled
    const evidenceFiles = Array.isArray(grievance.evidenceFiles) ? grievance.evidenceFiles : [];
    const resolutionEvidence = Array.isArray(grievance.resolutionEvidence) ? grievance.resolutionEvidence : [];

    const [newGrievance] = await db
      .insert(grievances)
      .values({
        ...grievance,
        userId: user.id,
        grievanceNumber,
        status: "pending",
        priority: "medium",
        evidenceFiles,
        resolutionEvidence,
        acceptBy,
      })
      .returning();

    const transactionHash = `0x${Math.random().toString(16).substring(2, 66)}`;
    await this.createBlockchainRecord({
      grievanceId: newGrievance.id,
      transactionHash,
      blockNumber: String(Math.floor(Math.random() * 1000000)),
      eventType: "GRIEVANCE_SUBMITTED",
      eventData: JSON.stringify({
        grievanceNumber: newGrievance.grievanceNumber,
        category: newGrievance.category,
        timestamp: new Date().toISOString(),
      }),
    });

    return newGrievance;
  }

  async updateGrievanceStatus(
    id: string,
    status: string,
    updates?: Partial<Grievance>
  ): Promise<Grievance | undefined> {
    const [updated] = await db
      .update(grievances)
      .set({
        status,
        updatedAt: new Date(),
        ...updates,
      })
      .where(eq(grievances.id, id))
      .returning();

    if (updated) {
      const transactionHash = `0x${Math.random().toString(16).substring(2, 66)}`;
      await this.createBlockchainRecord({
        grievanceId: updated.id,
        transactionHash,
        blockNumber: String(Math.floor(Math.random() * 1000000)),
        eventType: "STATUS_UPDATED",
        eventData: JSON.stringify({
          grievanceNumber: updated.grievanceNumber,
          newStatus: status,
          timestamp: new Date().toISOString(),
        }),
      });
    }

    return updated || undefined;
  }

  async acceptGrievance(
    id: string,
    officerId: string,
    resolutionTimeline: number
  ): Promise<Grievance | undefined> {
    // Get the current grievance to check its state
    const grievance = await this.getGrievance(id);
    if (!grievance) {
      throw new Error("Grievance not found");
    }

    // Check if the grievance can be accepted
    if (grievance.status !== "pending") {
      throw new Error("Grievance is not in pending state");
    }

    // Check if we're still within the acceptBy window
    if (grievance.acceptBy && new Date(grievance.acceptBy) < new Date()) {
      throw new Error("Acceptance window has expired");
    }

    // Calculate due date
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + resolutionTimeline);

    // Also set verification deadline (3 days after due date)
    const verificationDeadline = new Date(dueDate);
    verificationDeadline.setDate(verificationDeadline.getDate() + 3);

    const [updated] = await db
      .update(grievances)
      .set({
        status: "in_progress",
        assignedTo: officerId,
        resolutionTimeline,
        dueDate,
        verificationDeadline,
        updatedAt: new Date(),
      })
      .where(eq(grievances.id, id))
      .returning();

    if (updated) {
      const transactionHash = `0x${Math.random().toString(16).substring(2, 66)}`;
      await this.createBlockchainRecord({
        grievanceId: updated.id,
        transactionHash,
        blockNumber: String(Math.floor(Math.random() * 1000000)),
        eventType: "TASK_ACCEPTED",
        eventData: JSON.stringify({
          grievanceNumber: updated.grievanceNumber,
          officerId,
          resolutionTimeline,
          dueDate: dueDate.toISOString(),
          timestamp: new Date().toISOString(),
        }),
      });
    }

    return updated || undefined;
  }

  async createVerification(
    data: {
      grievanceId: string;
      verificationType: "verify" | "dispute";
      status: "verified" | "disputed";
      comments?: string | null;
      evidenceFiles?: string[];
    },
    userId: string
  ): Promise<Verification> {
    // First validate that grievance exists
    const grievance = await this.getGrievance(data.grievanceId);
    if (!grievance) {
      throw new Error("Grievance not found");
    }

    const verificationData = {
      ...data,
      userId,
      evidenceFiles: data.evidenceFiles || [],
    };

    const [verification] = await db
      .insert(verifications)
      .values(verificationData)
      .returning();

    // Record verification on blockchain
    const transactionHash = `0x${Math.random().toString(16).substring(2, 66)}`;
    await this.createBlockchainRecord({
      grievanceId: grievance.id,
      transactionHash,
      blockNumber: String(Math.floor(Math.random() * 1000000)),
      eventType: "COMMUNITY_VERIFICATION",
      eventData: JSON.stringify({
        grievanceNumber: grievance.grievanceNumber,
        verificationType: verification.verificationType,
        status: verification.status,
        verificationId: verification.id,
        timestamp: new Date().toISOString(),
      }),
    });

    return verification;
  }

  async getVerificationsByGrievance(grievanceId: string): Promise<Verification[]> {
    return await db
      .select()
      .from(verifications)
      .where(eq(verifications.grievanceId, grievanceId))
      .orderBy(desc(verifications.createdAt));
  }

  async createBlockchainRecord(record: NewBlockchainRecord): Promise<BlockchainRecord> {
    const [newRecord] = await db
      .insert(blockchainRecords)
      .values(record)
      .returning();

    return newRecord;
  }

  async getBlockchainRecordsByGrievance(grievanceId: string): Promise<BlockchainRecord[]> {
    return await db
      .select()
      .from(blockchainRecords)
      .where(eq(blockchainRecords.grievanceId, grievanceId))
      .orderBy(desc(blockchainRecords.timestamp));
  }

  // Community Verification & User Satisfaction
  async submitUserSatisfaction(
    grievanceId: string,
    satisfaction: "satisfied" | "not_satisfied"
  ): Promise<Grievance | undefined> {
    const [updated] = await db
      .update(grievances)
      .set({
        userSatisfaction: satisfaction,
        userSatisfactionAt: new Date(),
        status: satisfaction === "satisfied" ? "resolved" : "in_progress",
        updatedAt: new Date(),
      })
      .where(eq(grievances.id, grievanceId))
      .returning();

    if (updated) {
      const transactionHash = `0x${Math.random().toString(16).substring(2, 66)}`;
      await this.createBlockchainRecord({
        grievanceId: updated.id,
        transactionHash,
        blockNumber: String(Math.floor(Math.random() * 1000000)),
        eventType: "USER_SATISFACTION",
        eventData: JSON.stringify({
          grievanceNumber: updated.grievanceNumber,
          satisfaction,
          timestamp: new Date().toISOString(),
        }),
      });
    }

    return updated || undefined;
  }

  async submitCommunityVote(
    grievanceId: string,
    voteType: "verify" | "dispute",
    userId: string,
    comments?: string
  ): Promise<Grievance | undefined> {
    const grievance = await this.getGrievance(grievanceId);
    if (!grievance) return undefined;

    if (grievance.userSatisfaction) {
      return grievance;
    }

    // 1. First check if the voter is the original submitter of the grievance
    const isOriginalSubmitter = userId === grievance.userId;
    console.log(`Vote check - Voter ID: ${userId}, Grievance submitter ID: ${grievance.userId}, Is submitter: ${isOriginalSubmitter}`);
    
    // 2. Check for duplicate votes - return existing state if user already voted
    const [existingVote] = await db
      .select()
      .from(verifications)
      .where(and(eq(verifications.grievanceId, grievanceId), eq(verifications.userId, userId)));

    if (existingVote) {
      console.log(`Duplicate vote detected for user ${userId} on grievance ${grievanceId}`);
      return grievance;
    }

    // 3. Calculate new vote counts for threshold checking
    const verifyCount = voteType === "verify" ? grievance.communityVerifyCount + 1 : grievance.communityVerifyCount;
    const disputeCount = voteType === "dispute" ? grievance.communityDisputeCount + 1 : grievance.communityDisputeCount;

    let newStatus = grievance.status;
    console.log(`Vote status check - Current status: ${grievance.status}, Vote type: ${voteType}, Is submitter: ${isOriginalSubmitter}`);
    
    // 4. Apply vote logic in order:
    // - Original submitter verify = auto-resolve
    // - Dispute = move to in_progress
    // - Community verify threshold (5 votes) = resolve
    let shouldSubmitToBlockchain = false;
    
    if (voteType === "verify" && isOriginalSubmitter) {
      newStatus = "resolved"; // Auto-verify when original submitter verifies
      shouldSubmitToBlockchain = true; // Submit to blockchain when owner verifies
      console.log(`Original submitter verified - Setting status to resolved`);
    } else if (voteType === "dispute") {
      newStatus = "in_progress";
      console.log(`Dispute vote - Setting status to in_progress`);
    } else if (verifyCount >= 5) { // Increased threshold to 5 votes as requested
      newStatus = "resolved";
      shouldSubmitToBlockchain = true; // Submit to blockchain when community verifies
      console.log(`Community threshold (5 votes) reached - Setting status to resolved`);
    }
    console.log(`Final status will be: ${newStatus}`);

    // If grievance is being resolved, submit to blockchain
    if (shouldSubmitToBlockchain) {
      try {
        const grievanceData = {
          id: grievanceId,
          title: grievance.title,
          description: grievance.description,
          category: grievance.category,
          status: "resolved",
          verificationMethod: isOriginalSubmitter ? "owner_verified" : "community_verified",
          verifyCount,
          resolvedAt: new Date().toISOString()
        };
        
        // Generate a hash of the grievance data for blockchain storage
        const grievanceHash = Buffer.from(JSON.stringify(grievanceData)).toString('base64');
        
        // Record blockchain transaction
        const txHash = `0x${Math.random().toString(16).substring(2, 66)}`; // This will be replaced with actual tx hash
        await this.createBlockchainRecord({
          grievanceId: grievanceId,
          transactionHash: txHash,
          blockNumber: String(Math.floor(Math.random() * 1000000)),
          eventType: "GRIEVANCE_VERIFIED",
          eventData: JSON.stringify({
            grievanceNumber: grievance.grievanceNumber,
            verificationMethod: isOriginalSubmitter ? "owner_verified" : "community_verified",
            verifyCount,
            timestamp: new Date().toISOString()
          })
        });
        
        // Submit to blockchain
        const { blockchainService } = await import('./blockchain');
        await blockchainService.submitGrievance(grievanceHash, grievance.userId);
      } catch (error) {
        console.error('Error submitting to blockchain:', error);
        // Continue with database update even if blockchain submission fails
      }
    }

    const [updated] = await db
      .update(grievances)
      .set({
        communityVerifyCount: verifyCount,
        communityDisputeCount: disputeCount,
        status: newStatus,
        updatedAt: new Date(),
      })
      .where(eq(grievances.id, grievanceId))
      .returning();

    await this.createVerification({
      grievanceId: grievanceId,
      verificationType: voteType,
      status: voteType === "verify" ? "verified" : "disputed",
      comments: comments || null,
      evidenceFiles: [],
    }, userId);

    return updated || undefined;
  }

  async getPendingVerificationGrievances(): Promise<Grievance[]> {
    return await db
      .select()
      .from(grievances)
      .where(eq(grievances.status, "pending_verification"))
      .orderBy(desc(grievances.resolvedAt));
  }

  // Escalation Management
  async escalateGrievance(
    grievanceId: string,
    reason: string,
    officerId?: string
  ): Promise<Grievance | undefined> {
    const grievance = await this.getGrievance(grievanceId);
    if (!grievance) return undefined;

    const authorityLevels = ["panchayat", "block", "district", "state"];
    const currentIndex = authorityLevels.indexOf(grievance.currentAuthorityLevel);
    const nextLevel = authorityLevels[Math.min(currentIndex + 1, authorityLevels.length - 1)];

    const escalationDueDate = new Date();
    escalationDueDate.setDate(escalationDueDate.getDate() + 10);

    const [updated] = await db
      .update(grievances)
      .set({
        currentAuthorityLevel: nextLevel,
        escalationCount: grievance.escalationCount + 1,
        escalationReason: reason,
        escalationDueDate,
        isEscalated: true,
        escalatedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(grievances.id, grievanceId))
      .returning();

    if (updated) {
      await this.createEscalationHistory({
        grievanceId,
        fromLevel: grievance.currentAuthorityLevel,
        toLevel: nextLevel,
        reason,
        escalatedBy: officerId || null,
        autoEscalated: !officerId,
      });

      const transactionHash = `0x${Math.random().toString(16).substring(2, 66)}`;
      await this.createBlockchainRecord({
        grievanceId: updated.id,
        transactionHash,
        blockNumber: String(Math.floor(Math.random() * 1000000)),
        eventType: "GRIEVANCE_ESCALATED",
        eventData: JSON.stringify({
          grievanceNumber: updated.grievanceNumber,
          fromLevel: grievance.currentAuthorityLevel,
          toLevel: nextLevel,
          reason,
          autoEscalated: !officerId,
          timestamp: new Date().toISOString(),
        }),
      });
    }

    return updated || undefined;
  }

  async createEscalationHistory(history: NewEscalationRecord): Promise<EscalationRecord> {
    const [newHistory] = await db
      .insert(escalationHistory)
      .values(history)
      .returning();

    return newHistory;
  }

  async getEscalationHistory(grievanceId: string): Promise<EscalationRecord[]> {
    return await db
      .select()
      .from(escalationHistory)
      .where(eq(escalationHistory.grievanceId, grievanceId))
      .orderBy(desc(escalationHistory.createdAt));
  }

  async cannotResolve(
    grievanceId: string,
    reason: string,
    officerId: string
  ): Promise<Grievance | undefined> {
    const [updated] = await db
      .update(grievances)
      .set({
        canResolve: false,
        escalationReason: reason,
        updatedAt: new Date(),
      })
      .where(eq(grievances.id, grievanceId))
      .returning();

    if (updated) {
      await this.escalateGrievance(grievanceId, reason, officerId);
    }

    return updated || undefined;
  }

  // Admin Panel
  async getDisputedGrievances(): Promise<Grievance[]> {
    return await db
      .select()
      .from(grievances)
      .where(or(
        eq(grievances.userSatisfaction, "not_satisfied"),
        gt(grievances.communityDisputeCount, 0)
      ))
      .orderBy(desc(grievances.updatedAt));
  }

  async getOverdueGrievances(): Promise<Grievance[]> {
    const now = new Date();
    return await db
      .select()
      .from(grievances)
      .where(
        and(
          lt(grievances.dueDate, now),
          or(
            eq(grievances.status, "pending"),
            eq(grievances.status, "in_progress")
          )
        )
      )
      .orderBy(desc(grievances.dueDate));
  }
}

export const storage = new DatabaseStorage();
