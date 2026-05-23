use anchor_lang::prelude::*;
use crate::state::*;
use crate::error::OobeError;

#[derive(Accounts)]
pub struct UpdateReputation<'info> {
    #[account(mut)]
    pub agent: Account<'info, Agent>,
    #[account(
        seeds = [b"oracle"],
        bump = oracle.bump,
        has_one = authority @ OobeError::Unauthorized,
    )]
    pub oracle: Account<'info, ReputationOracle>,
    pub authority: Signer<'info>,
}

pub fn handler(ctx: Context<UpdateReputation>, score_add: u64) -> Result<()> {
    let agent = &mut ctx.accounts.agent;
    require!(agent.is_active, OobeError::AgentAlreadyInactive);

    agent.reputation_score = agent.reputation_score.checked_add(score_add).unwrap();
    agent.reputation_count = agent.reputation_count.checked_add(1).unwrap();
    agent.updated_at = Clock::get()?.unix_timestamp;

    Ok(())
}
