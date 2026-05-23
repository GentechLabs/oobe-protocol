import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { Keypair, PublicKey, LAMPORTS_PER_SOL } from "@solana/web3.js";
import { expect } from "chai";
import { OobeProtocol } from "../types/oobe_protocol";
import {
  PricingTier,
  findOraclePda,
  findAgentPda,
} from "../sdk/src/index";

const PROGRAM_ID = new PublicKey(
  "3GE2ac1UgJpmuXTUGruMXNq9UCjefch8GFrjVuuqGRJS"
);

describe("oobe-protocol", () => {
  const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);

  const program = anchor.workspace.OobeProtocol as Program<OobeProtocol>;
  const authority = (provider.wallet as anchor.Wallet).payer;
  const agentWallet = Keypair.generate();
  const oracleAuthority = Keypair.generate();

  // Fund test wallets
  before(async () => {
    // Airdrop to authority if needed
    const authBalance = await provider.connection.getBalance(authority.publicKey);
    if (authBalance < 10 * LAMPORTS_PER_SOL) {
      const sig = await provider.connection.requestAirdrop(
        authority.publicKey,
        10 * LAMPORTS_PER_SOL
      );
      await provider.connection.confirmTransaction(sig);
    }

    // Fund oracle authority
    const sig = await provider.connection.requestAirdrop(
      oracleAuthority.publicKey,
      10 * LAMPORTS_PER_SOL
    );
    await provider.connection.confirmTransaction(sig);
  });

  // ── Oracle Tests ──────────────────────────────────────────

  describe("initialize_oracle", () => {
    it("creates the reputation oracle PDA", async () => {
      const [oraclePda] = findOraclePda();

      await program.methods
        .initializeOracle()
        .accounts({
          oracle: oraclePda,
          authority: authority.publicKey,
          systemProgram: anchor.web3.SystemProgram.programId,
        } as any)
        .signers([authority])
        .rpc();

      const oracle = await program.account.ReputationOracle.fetch(oraclePda);
      expect(oracle.authority.toBase58()).to.equal(
        authority.publicKey.toBase58()
      );
      expect(oracle.bump).to.be.greaterThan(0);
    });

    it("fails to initialize oracle twice", async () => {
      const [oraclePda] = findOraclePda();
      try {
        await program.methods
          .initializeOracle()
          .accounts({
            oracle: oraclePda,
            authority: authority.publicKey,
            systemProgram: anchor.web3.SystemProgram.programId,
          } as any)
          .signers([authority])
          .rpc();
        expect.fail("Should have thrown");
      } catch (err) {
        expect(err).to.exist;
      }
    });
  });

  // ── Agent Registration Tests ──────────────────────────────

  describe("register_agent", () => {
    const agentName = "test-agent-1";

    it("registers a new agent with Free tier", async () => {
      const [agentPda] = findAgentPda(authority.publicKey, agentName);

      await program.methods
        .registerAgent(
          agentName,
          ["code_generation", "chat"],
          PricingTier.Free,
          new anchor.BN(0)
        )
        .accounts({
          agent: agentPda,
          authority: authority.publicKey,
          systemProgram: anchor.web3.SystemProgram.programId,
        } as any)
        .signers([authority])
        .rpc();

      const agent = await program.account.Agent.fetch(agentPda);
      expect(agent.name).to.equal(agentName);
      expect(agent.authority.toBase58()).to.equal(
        authority.publicKey.toBase58()
      );
      expect(agent.capabilities).to.deep.equal(["code_generation", "chat"]);
      expect(agent.isActive).to.be.true;
      expect(agent.priceLamports.toNumber()).to.equal(0);
      expect(agent.reputationScore.toNumber()).to.equal(0);
      expect(agent.reputationCount).to.equal(0);
      expect(agent.agentId).to.have.length(32);
    });

    it("registers an agent with Premium tier and a price", async () => {
      const name = "premium-agent";
      const [agentPda] = findAgentPda(authority.publicKey, name);

      await program.methods
        .registerAgent(
          name,
          ["data_analysis"],
          PricingTier.Premium,
          new anchor.BN(LAMPORTS_PER_SOL / 10) // 0.1 SOL
        )
        .accounts({
          agent: agentPda,
          authority: authority.publicKey,
          systemProgram: anchor.web3.SystemProgram.programId,
        } as any)
        .signers([authority])
        .rpc();

      const agent = await program.account.Agent.fetch(agentPda);
      expect(agent.pricingTier).to.deep.equal({ premium: {} });
      expect(agent.priceLamports.toNumber()).to.equal(LAMPORTS_PER_SOL / 10);
    });

    it("registers an agent with Enterprise tier", async () => {
      const name = "enterprise-agent";
      const [agentPda] = findAgentPda(authority.publicKey, name);

      await program.methods
        .registerAgent(
          name,
          ["security_audit", "code_review", "deployment"],
          PricingTier.Enterprise,
          new anchor.BN(LAMPORTS_PER_SOL)
        )
        .accounts({
          agent: agentPda,
          authority: authority.publicKey,
          systemProgram: anchor.web3.SystemProgram.programId,
        } as any)
        .signers([authority])
        .rpc();

      const agent = await program.account.Agent.fetch(agentPda);
      expect(agent.pricingTier).to.deep.equal({ enterprise: {} });
      expect(agent.capabilities).to.have.length(3);
    });

    it("rejects a name that is too long", async () => {
      const longName = "a".repeat(65);
      const [agentPda] = findAgentPda(authority.publicKey, longName);
      try {
        await program.methods
          .registerAgent(longName, [], PricingTier.Free, new anchor.BN(0))
          .accounts({
            agent: agentPda,
            authority: authority.publicKey,
            systemProgram: anchor.web3.SystemProgram.programId,
          } as any)
          .signers([authority])
          .rpc();
        expect.fail("Should have thrown NameTooLong");
      } catch (err: any) {
        expect(err.toString()).to.contain("NameTooLong");
      }
    });

    it("rejects too many capabilities", async () => {
      const name = "cap-test";
      const caps = Array(11).fill("capability");
      const [agentPda] = findAgentPda(authority.publicKey, name);
      try {
        await program.methods
          .registerAgent(name, caps, PricingTier.Free, new anchor.BN(0))
          .accounts({
            agent: agentPda,
            authority: authority.publicKey,
            systemProgram: anchor.web3.SystemProgram.programId,
          } as any)
          .signers([authority])
          .rpc();
        expect.fail("Should have thrown TooManyCapabilities");
      } catch (err: any) {
        expect(err.toString()).to.contain("TooManyCapabilities");
      }
    });

    it("rejects a capability that is too long", async () => {
      const name = "caplen-test";
      const caps = ["a".repeat(33)];
      const [agentPda] = findAgentPda(authority.publicKey, name);
      try {
        await program.methods
          .registerAgent(name, caps, PricingTier.Free, new anchor.BN(0))
          .accounts({
            agent: agentPda,
            authority: authority.publicKey,
            systemProgram: anchor.web3.SystemProgram.programId,
          } as any)
          .signers([authority])
          .rpc();
        expect.fail("Should have thrown CapabilityTooLong");
      } catch (err: any) {
        expect(err.toString()).to.contain("CapabilityTooLong");
      }
    });

    it("rejects duplicate agent name for same authority", async () => {
      const [agentPda] = findAgentPda(authority.publicKey, agentName);
      try {
        await program.methods
          .registerAgent(agentName, [], PricingTier.Free, new anchor.BN(0))
          .accounts({
            agent: agentPda,
            authority: authority.publicKey,
            systemProgram: anchor.web3.SystemProgram.programId,
          } as any)
          .signers([authority])
          .rpc();
        expect.fail("Should have thrown (account already exists)");
      } catch (err) {
        expect(err).to.exist;
      }
    });
  });

  // ── Update Agent Tests ────────────────────────────────────

  describe("update_agent", () => {
    const name = "update-test";

    before(async () => {
      // Register agent to update
      const [agentPda] = findAgentPda(authority.publicKey, name);
      await program.methods
        .registerAgent(name, ["old_cap"], PricingTier.Free, new anchor.BN(0))
        .accounts({
          agent: agentPda,
          authority: authority.publicKey,
          systemProgram: anchor.web3.SystemProgram.programId,
        } as any)
        .signers([authority])
        .rpc();
    });

    it("updates capabilities only", async () => {
      const [agentPda] = findAgentPda(authority.publicKey, name);

      await program.methods
        .updateAgent(name, ["new_cap_1", "new_cap_2"], null, null)
        .accounts({
          agent: agentPda,
          authority: authority.publicKey,
        } as any)
        .signers([authority])
        .rpc();

      const agent = await program.account.Agent.fetch(agentPda);
      expect(agent.capabilities).to.deep.equal(["new_cap_1", "new_cap_2"]);
      expect(agent.pricingTier).to.deep.equal({ free: {} }); // unchanged
    });

    it("updates tier and price together", async () => {
      const [agentPda] = findAgentPda(authority.publicKey, name);

      await program.methods
        .updateAgent(name, null, PricingTier.Premium, new anchor.BN(LAMPORTS_PER_SOL / 5))
        .accounts({
          agent: agentPda,
          authority: authority.publicKey,
        } as any)
        .signers([authority])
        .rpc();

      const agent = await program.account.Agent.fetch(agentPda);
      expect(agent.pricingTier).to.deep.equal({ premium: {} });
      expect(agent.priceLamports.toNumber()).to.equal(LAMPORTS_PER_SOL / 5);
      expect(agent.capabilities).to.deep.equal(["new_cap_1", "new_cap_2"]); // unchanged
    });

    it("rejects unauthorized update", async () => {
      const [agentPda] = findAgentPda(authority.publicKey, name);
      const attacker = Keypair.generate();

      try {
        await program.methods
          .updateAgent(name, null, null, null)
          .accounts({
            agent: agentPda,
            authority: attacker.publicKey,
          } as any)
          .signers([attacker])
          .rpc();
        expect.fail("Should have thrown Unauthorized");
      } catch (err: any) {
        expect(err.toString()).to.contain("Unauthorized");
      }
    });

    it("rejects too many capabilities on update", async () => {
      const [agentPda] = findAgentPda(authority.publicKey, name);
      const tooMany = Array(15).fill("cap");
      try {
        await program.methods
          .updateAgent(name, tooMany, null, null)
          .accounts({
            agent: agentPda,
            authority: authority.publicKey,
          } as any)
          .signers([authority])
          .rpc();
        expect.fail("Should have thrown TooManyCapabilities");
      } catch (err: any) {
        expect(err.toString()).to.contain("TooManyCapabilities");
      }
    });
  });

  // ── Reputation Tests ──────────────────────────────────────

  describe("update_reputation", () => {
    const name = "rep-test";
    let agentPda: PublicKey;

    before(async () => {
      agentPda = (await findAgentPda(authority.publicKey, name))[0];
      await program.methods
        .registerAgent(name, ["rep_cap"], PricingTier.Free, new anchor.BN(0))
        .accounts({
          agent: agentPda,
          authority: authority.publicKey,
          systemProgram: anchor.web3.SystemProgram.programId,
        } as any)
        .signers([authority])
        .rpc();

      // Re-initialize oracle with oracleAuthority as the authority
      const [oraclePda] = findOraclePda();
      // Transfer oracle authority - need to reinitialize with new authority
      // For this test, we use the existing oracle initialized with `authority`
    });

    it("oracle authority can update reputation", async () => {
      const [oraclePda] = findOraclePda();

      await program.methods
        .updateReputation(new anchor.BN(100))
        .accounts({
          agent: agentPda,
          oracle: oraclePda,
          authority: authority.publicKey,
        } as any)
        .signers([authority])
        .rpc();

      const agent = await program.account.Agent.fetch(agentPda);
      expect(agent.reputationScore.toNumber()).to.equal(100);
      expect(agent.reputationCount).to.equal(1);
    });

    it("accumulates reputation across multiple calls", async () => {
      const [oraclePda] = findOraclePda();

      await program.methods
        .updateReputation(new anchor.BN(50))
        .accounts({
          agent: agentPda,
          oracle: oraclePda,
          authority: authority.publicKey,
        } as any)
        .signers([authority])
        .rpc();

      const agent = await program.account.Agent.fetch(agentPda);
      expect(agent.reputationScore.toNumber()).to.equal(150);
      expect(agent.reputationCount).to.equal(2);
    });

    it("rejects non-oracle authority", async () => {
      const [oraclePda] = findOraclePda();
      const fakeAuthority = Keypair.generate();

      try {
        await program.methods
          .updateReputation(new anchor.BN(10))
          .accounts({
            agent: agentPda,
            oracle: oraclePda,
            authority: fakeAuthority.publicKey,
          } as any)
          .signers([fakeAuthority])
          .rpc();
        expect.fail("Should have thrown Unauthorized");
      } catch (err: any) {
        expect(err.toString()).to.contain("Unauthorized");
      }
    });
  });

  // ── Deactivate Agent Tests ────────────────────────────────

  describe("deactivate_agent", () => {
    const name = "deactivate-test";
    let agentPda: PublicKey;

    before(async () => {
      agentPda = (await findAgentPda(authority.publicKey, name))[0];
      await program.methods
        .registerAgent(name, ["dcap"], PricingTier.Free, new anchor.BN(0))
        .accounts({
          agent: agentPda,
          authority: authority.publicKey,
          systemProgram: anchor.web3.SystemProgram.programId,
        } as any)
        .signers([authority])
        .rpc();
    });

    it("soft-deletes an active agent", async () => {
      await program.methods
        .deactivateAgent(name)
        .accounts({
          agent: agentPda,
          authority: authority.publicKey,
        } as any)
        .signers([authority])
        .rpc();

      const agent = await program.account.Agent.fetch(agentPda);
      expect(agent.isActive).to.be.false;
    });

    it("rejects deactivation of already-inactive agent", async () => {
      try {
        await program.methods
          .deactivateAgent(name)
          .accounts({
            agent: agentPda,
            authority: authority.publicKey,
          } as any)
          .signers([authority])
          .rpc();
        expect.fail("Should have thrown AgentAlreadyInactive");
      } catch (err: any) {
        expect(err.toString()).to.contain("AgentAlreadyInactive");
      }
    });

    it("rejects unauthorized deactivation", async () => {
      const name2 = "deauth-test";
      const agentPda2 = (await findAgentPda(authority.publicKey, name2))[0];
      await program.methods
        .registerAgent(name2, [], PricingTier.Free, new anchor.BN(0))
        .accounts({
          agent: agentPda2,
          authority: authority.publicKey,
          systemProgram: anchor.web3.SystemProgram.programId,
        } as any)
        .signers([authority])
        .rpc();

      const attacker = Keypair.generate();
      try {
        await program.methods
          .deactivateAgent(name2)
          .accounts({
            agent: agentPda2,
            authority: attacker.publicKey,
          } as any)
          .signers([attacker])
          .rpc();
        expect.fail("Should have thrown Unauthorized");
      } catch (err: any) {
        expect(err.toString()).to.contain("Unauthorized");
      }
    });
  });

  // ── Get Agent (View) Tests ────────────────────────────────

  describe("get_agent", () => {
    it("emits agent info in logs", async () => {
      const name = "view-test";
      const agentPda = (await findAgentPda(authority.publicKey, name))[0];
      await program.methods
        .registerAgent(name, ["view_cap"], PricingTier.Premium, new anchor.BN(LAMPORTS_PER_SOL))
        .accounts({
          agent: agentPda,
          authority: authority.publicKey,
          systemProgram: anchor.web3.SystemProgram.programId,
        } as any)
        .signers([authority])
        .rpc();

      const tx = await program.methods
        .getAgent()
        .accounts({
          agent: agentPda,
        } as any)
        .rpc();

      expect(tx).to.be.a("string");
    });
  });

  // ── PDA Derivation Tests ──────────────────────────────────

  describe("PDA derivation", () => {
    it("derives consistent oracle PDA", () => {
      const [pda1, bump1] = findOraclePda();
      const [pda2, bump2] = findOraclePda();
      expect(pda1.toBase58()).to.equal(pda2.toBase58());
      expect(bump1).to.equal(bump2);
    });

    it("derives consistent agent PDA for same inputs", () => {
      const [pda1, bump1] = findAgentPda(authority.publicKey, "my-agent");
      const [pda2, bump2] = findAgentPda(authority.publicKey, "my-agent");
      expect(pda1.toBase58()).to.equal(pda2.toBase58());
      expect(bump1).to.equal(bump2);
    });

    it("derives different agent PDAs for different names", () => {
      const [pda1] = findAgentPda(authority.publicKey, "agent-a");
      const [pda2] = findAgentPda(authority.publicKey, "agent-b");
      expect(pda1.toBase58()).to.not.equal(pda2.toBase58());
    });

    it("derives different agent PDAs for different authorities", () => {
      const otherWallet = Keypair.generate();
      const [pda1] = findAgentPda(authority.publicKey, "same-name");
      const [pda2] = findAgentPda(otherWallet.publicKey, "same-name");
      expect(pda1.toBase58()).to.not.equal(pda2.toBase58());
    });
  });
});
