use anchor_lang::prelude::*;
use crate::error::OobeError;
use crate::state::*;

#[derive(Accounts)]
#[instruction(name: String)]
pub struct UpdateAgent<'info> {
    #[account(
        mut,
        seeds = [b"agent", authority.key().as_ref(), name.as_bytes()],
        bump = agent.bump,
        has_one = authority @ OobeError::Unauthorized,
    )]
    pub agent: Account<'info, Agent>,
    pub authority: Signer<'info>,
}

pub fn handler(
    ctx: Context<UpdateAgent>,
    _name: String,
    capabilities: Option<Vec<String>>,
    tier: Option<PricingTier>,
    price: Option<u64>,
) -> Result<()> {
    let agent = &mut ctx.accounts.agent;

    if let Some(caps) = capabilities {
        require!(
            caps.len() <= Agent::MAX_CAPABILITIES,
            OobeError::TooManyCapabilities
        );
        for cap in &caps {
            require!(
                cap.len() <= Agent::MAX_CAPABILITY_LEN,
                OobeError::CapabilityTooLong
            );
        }
        agent.capabilities = caps;
    }

    if let Some(t) = tier {
        agent.pricing_tier = t;
    }

    if let Some(p) = price {
        agent.price_lamports = p;
    }

    agent.updated_at = Clock::get()?.unix_timestamp;

    Ok(())
}
