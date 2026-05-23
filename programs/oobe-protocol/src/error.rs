use anchor_lang::prelude::*;

#[error_code]
pub enum OobeError {
    #[msg("Name must be 64 characters or less")]
    NameTooLong,
    #[msg("Too many capabilities (max 10)")]
    TooManyCapabilities,
    #[msg("Each capability must be 32 characters or less")]
    CapabilityTooLong,
    #[msg("Unauthorized action")]
    Unauthorized,
    #[msg("Agent account not found")]
    AgentNotFound,
    #[msg("Agent is already inactive")]
    AgentAlreadyInactive,
}
