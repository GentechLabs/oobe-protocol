use anchor_lang::prelude::*;
use crate::state::*;
use crate::error::OobeError;

#[derive(Accounts)]
#[instruction(name: String)]
pub struct DeactivateAgent<'info> {
    #[account(
        mut,
        seeds = [b"agent", authority.key().as_ref(), name.as_bytes()],
        bump = agent.bump,
        has_one = authority @ OobeError::Unauthorized,
    )]
    pub agent: Account<'info, Agent>,
    pub authority: Signer<'info>,
}

pub fn handler(ctx: Context<DeactivateAgent>, _name: String) -> Result<()> {
    let agent = &mut ctx.accounts.agent;
    require!(agent.is_active, OobeError::AgentAlreadyInactive);
    agent.is_active = false;
    agent.updated_at = Clock::get()?.unix_timestamp;
    Ok(())
}
