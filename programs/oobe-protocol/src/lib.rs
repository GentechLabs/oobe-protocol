pub mod constants;
pub mod error;
pub mod instructions;
pub mod state;

use anchor_lang::prelude::*;

pub use constants::*;
pub use instructions::*;
pub use state::*;

declare_id!("3GE2ac1UgJpmuXTUGruMXNq9UCjefch8GFrjVuuqGRJS");

#[program]
pub mod oobe_protocol {
    use super::*;

    pub fn initialize_oracle(ctx: Context<InitializeOracle>) -> Result<()> {
        instructions::initialize_oracle::handler(ctx)
    }

    pub fn register_agent(
        ctx: Context<RegisterAgent>,
        name: String,
        capabilities: Vec<String>,
        tier: PricingTier,
        price_lamports: u64,
    ) -> Result<()> {
        instructions::register_agent::handler(ctx, name, capabilities, tier, price_lamports)
    }

    pub fn update_agent(
        ctx: Context<UpdateAgent>,
        name: String,
        capabilities: Option<Vec<String>>,
        tier: Option<PricingTier>,
        price: Option<u64>,
    ) -> Result<()> {
        instructions::update_agent::handler(ctx, name, capabilities, tier, price)
    }

    pub fn update_reputation(
        ctx: Context<UpdateReputation>,
        score_add: u64,
    ) -> Result<()> {
        instructions::update_reputation::handler(ctx, score_add)
    }

    pub fn deactivate_agent(ctx: Context<DeactivateAgent>, name: String) -> Result<()> {
        instructions::deactivate_agent::handler(ctx, name)
    }

    pub fn get_agent(ctx: Context<GetAgent>) -> Result<()> {
        instructions::get_agent::handler(ctx)
    }
}
