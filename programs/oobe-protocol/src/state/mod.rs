use anchor_lang::prelude::*;

#[account]
pub struct Agent {
    pub authority: Pubkey,
    pub agent_id: [u8; 32],
    pub name: String,
    pub capabilities: Vec<String>,
    pub pricing_tier: PricingTier,
    pub price_lamports: u64,
    pub reputation_score: u64,
    pub reputation_count: u32,
    pub registered_at: i64,
    pub updated_at: i64,
    pub is_active: bool,
    pub bump: u8,
}

impl Agent {
    pub const MAX_NAME_LEN: usize = 64;
    pub const MAX_CAPABILITIES: usize = 10;
    pub const MAX_CAPABILITY_LEN: usize = 32;

    pub fn space() -> usize {
        8 // discriminator
        + 32 // authority
        + 32 // agent_id
        + (4 + Self::MAX_NAME_LEN) // name
        + (4 + Self::MAX_CAPABILITIES * (4 + Self::MAX_CAPABILITY_LEN)) // capabilities
        + 1  // pricing_tier
        + 8  // price_lamports
        + 8  // reputation_score
        + 4  // reputation_count
        + 8  // registered_at
        + 8  // updated_at
        + 1  // is_active
        + 1  // bump
    }
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, PartialEq, Eq)]
pub enum PricingTier {
    Free,
    Premium,
    Enterprise,
}

#[account]
pub struct ReputationOracle {
    pub authority: Pubkey,
    pub bump: u8,
}

impl ReputationOracle {
    pub fn space() -> usize {
        8 // discriminator
        + 32 // authority
        + 1  // bump
    }
}
