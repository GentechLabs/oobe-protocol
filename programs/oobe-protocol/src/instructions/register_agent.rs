use anchor_lang::prelude::*;
use crate::error::OobeError;
use crate::state::*;

#[derive(Accounts)]
#[instruction(name: String)]
pub struct RegisterAgent<'info> {
    #[account(
        init,
        payer = authority,
        space = Agent::space(),
        seeds = [b"agent", authority.key().as_ref(), name.as_bytes()],
        bump,
    )]
    pub agent: Account<'info, Agent>,
    #[account(mut)]
    pub authority: Signer<'info>,
    pub system_program: Program<'info, System>,
}

pub fn handler(
    ctx: Context<RegisterAgent>,
    name: String,
    capabilities: Vec<String>,
    tier: PricingTier,
    price_lamports: u64,
) -> Result<()> {
    require!(name.len() <= Agent::MAX_NAME_LEN, OobeError::NameTooLong);
    require!(
        capabilities.len() <= Agent::MAX_CAPABILITIES,
        OobeError::TooManyCapabilities
    );
    for cap in &capabilities {
        require!(
            cap.len() <= Agent::MAX_CAPABILITY_LEN,
            OobeError::CapabilityTooLong
        );
    }

    let agent = &mut ctx.accounts.agent;
    agent.authority = ctx.accounts.authority.key();

    // Compute SHA256 of name for agent_id
    let name_hash = anchor_lang::solana_program::hash::hash(name.as_bytes());
    agent.agent_id = name_hash.to_bytes();

    agent.name = name;
    agent.capabilities = capabilities;
    agent.pricing_tier = tier;
    agent.price_lamports = price_lamports;
    agent.reputation_score = 0;
    agent.reputation_count = 0;
    agent.registered_at = Clock::get()?.unix_timestamp;
    agent.updated_at = Clock::get()?.unix_timestamp;
    agent.is_active = true;
    agent.bump = ctx.bumps.agent;

    Ok(())
}
