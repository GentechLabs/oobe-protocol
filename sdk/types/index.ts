// SDK types for the OOBE Protocol program
import { PublicKey } from "@solana/web3.js";
import { BN } from "@coral-xyz/anchor";

export interface AgentAccount {
  authority: PublicKey;
  agentId: number[];
  name: string;
  capabilities: string[];
  pricingTier: PricingTier;
  priceLamports: BN;
  reputationScore: BN;
  reputationCount: number;
  registeredAt: BN;
  updatedAt: BN;
  isActive: boolean;
  bump: number;
}

export interface ReputationOracleAccount {
  authority: PublicKey;
  bump: number;
}

export type PricingTier = { free: {} } | { premium: {} } | { enterprise: {} };

export const PricingTier = {
  Free: { free: {} } as const,
  Premium: { premium: {} } as const,
  Enterprise: { enterprise: {} } as const,
} as const;

export const PROGRAM_ID = new PublicKey(
  "3GE2ac1UgJpmuXTUGruMXNq9UCjefch8GFrjVuuqGRJS"
);

export const ORACLE_SEED = Buffer.from("oracle");
export const AGENT_SEED = Buffer.from("agent");
