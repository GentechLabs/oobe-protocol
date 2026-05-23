import { Program, AnchorProvider, BN } from "@coral-xyz/anchor";
import {
  PublicKey,
  SystemProgram,
  Keypair,
} from "@solana/web3.js";
import { OobeProtocol } from "../../types/oobe_protocol";
import {
  PROGRAM_ID,
  ORACLE_SEED,
  AGENT_SEED,
  PricingTier,
  AgentAccount,
  ReputationOracleAccount,
} from "../types/index";

export { PricingTier, PROGRAM_ID } from "../types/index";
export type { AgentAccount, ReputationOracleAccount } from "../types/index";

// ── PDA Derivation ──────────────────────────────────────────────

export function findOraclePda(): [PublicKey, number] {
  return PublicKey.findProgramAddressSync([ORACLE_SEED], PROGRAM_ID);
}

export function findAgentPda(
  authority: PublicKey,
  name: string
): [PublicKey, number] {
  return PublicKey.findProgramAddressSync(
    [AGENT_SEED, authority.toBuffer(), Buffer.from(name)],
    PROGRAM_ID
  );
}

// ── Instructions ────────────────────────────────────────────────

export async function initializeOracle(
  program: Program<OobeProtocol>,
  authority: Keypair
): Promise<string> {
  const [oraclePda] = findOraclePda();
  return program.methods
    .initializeOracle()
    .accounts({
      oracle: oraclePda,
      authority: authority.publicKey,
      systemProgram: SystemProgram.programId,
    } as any)
    .signers([authority])
    .rpc();
}

export async function registerAgent(
  program: Program<OobeProtocol>,
  authority: Keypair,
  name: string,
  capabilities: string[],
  tier: PricingTier,
  priceLamports: BN
): Promise<string> {
  const [agentPda] = findAgentPda(authority.publicKey, name);
  return program.methods
    .registerAgent(name, capabilities, tier as any, priceLamports)
    .accounts({
      agent: agentPda,
      authority: authority.publicKey,
      systemProgram: SystemProgram.programId,
    } as any)
    .signers([authority])
    .rpc();
}

export async function updateAgent(
  program: Program<OobeProtocol>,
  authority: Keypair,
  name: string,
  opts: {
    capabilities?: string[];
    tier?: PricingTier;
    price?: BN;
  } = {}
): Promise<string> {
  const [agentPda] = findAgentPda(authority.publicKey, name);
  return program.methods
    .updateAgent(
      name,
      opts.capabilities ?? null,
      (opts.tier as any) ?? null,
      opts.price ?? null
    )
    .accounts({
      agent: agentPda,
      authority: authority.publicKey,
    } as any)
    .signers([authority])
    .rpc();
}

export async function updateReputation(
  program: Program<OobeProtocol>,
  oracleAuthority: Keypair,
  agent: PublicKey,
  scoreAdd: BN
): Promise<string> {
  const [oraclePda] = findOraclePda();
  return program.methods
    .updateReputation(scoreAdd)
    .accounts({
      agent,
      oracle: oraclePda,
      authority: oracleAuthority.publicKey,
    } as any)
    .signers([oracleAuthority])
    .rpc();
}

export async function deactivateAgent(
  program: Program<OobeProtocol>,
  authority: Keypair,
  name: string
): Promise<string> {
  const [agentPda] = findAgentPda(authority.publicKey, name);
  return program.methods
    .deactivateAgent(name)
    .accounts({
      agent: agentPda,
      authority: authority.publicKey,
    } as any)
    .signers([authority])
    .rpc();
}

export async function getAgent(
  program: Program<OobeProtocol>,
  authority: PublicKey,
  name: string
): Promise<AgentAccount> {
  const [agentPda] = findAgentPda(authority, name);
  return program.account.Agent.fetch(agentPda) as unknown as Promise<AgentAccount>;
}

export async function getOracle(
  program: Program<OobeProtocol>
): Promise<ReputationOracleAccount> {
  const [oraclePda] = findOraclePda();
  return program.account.ReputationOracle.fetch(oraclePda) as Promise<ReputationOracleAccount>;
}
