use anchor_lang::prelude::*;
use crate::state::*;

#[derive(Accounts)]
pub struct GetAgent<'info> {
    #[account()]
    pub agent: Account<'info, Agent>,
}

pub fn handler(ctx: Context<GetAgent>) -> Result<()> {
    let agent = &ctx.accounts.agent;
    msg!("Agent: {}", agent.name);
    msg!("Authority: {}", agent.authority);
    msg!("Active: {}", agent.is_active);
    msg!("Reputation: {} ({} votes)", agent.reputation_score, agent.reputation_count);
    Ok(())
}
