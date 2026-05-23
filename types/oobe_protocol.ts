/**
 * Program IDL in camelCase format in order to be used in JS/TS.
 *
 * Note that this is only a type helper and is not the actual IDL. The original
 * {@link IDL} can be used at its original type or transformed to camelCase.
 */
export type OobeProtocol = {
  "address": "3GE2ac1UgJpmuXTUGruMXNq9UCjefch8GFrjVuuqGRJS",
  "metadata": {
    "name": "oobe_protocol",
    "version": "0.1.0",
    "spec": "0.1.0",
    "description": "OOBE Protocol - Agent Registry and Reputation System"
  },
  "instructions": [
    {
      "name": "initializeOracle",
      "discriminator": [184, 47, 190, 116, 166, 193, 183, 55],
      "accounts": [
        {
          "name": "oracle",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [111, 114, 97, 99, 108, 101]
              }
            ]
          }
        },
        {
          "name": "authority",
          "writable": true,
          "signer": true
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": []
    },
    {
      "name": "registerAgent",
      "discriminator": [82, 50, 100, 135, 209, 12, 47, 190],
      "accounts": [
        {
          "name": "agent",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [97, 103, 101, 110, 116]
              },
              {
                "kind": "account",
                "path": "authority"
              },
              {
                "kind": "arg",
                "path": "name"
              }
            ]
          }
        },
        {
          "name": "authority",
          "writable": true,
          "signer": true
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": [
        {
          "name": "name",
          "type": "string"
        },
        {
          "name": "capabilities",
          "type": {
            "vec": "string"
          }
        },
        {
          "name": "tier",
          "type": {
            "defined": {
              "name": "pricingTier"
            }
          }
        },
        {
          "name": "priceLamports",
          "type": "u64"
        }
      ]
    },
    {
      "name": "updateAgent",
      "discriminator": [190, 223, 107, 45, 239, 108, 43, 240],
      "accounts": [
        {
          "name": "agent",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [97, 103, 101, 110, 116]
              },
              {
                "kind": "account",
                "path": "authority"
              },
              {
                "kind": "arg",
                "path": "name"
              }
            ]
          }
        },
        {
          "name": "authority",
          "signer": true
        }
      ],
      "args": [
        {
          "name": "name",
          "type": "string"
        },
        {
          "name": "capabilities",
          "type": {
            "option": {
              "vec": "string"
            }
          }
        },
        {
          "name": "tier",
          "type": {
            "option": {
              "defined": {
                "name": "pricingTier"
              }
            }
          }
        },
        {
          "name": "price",
          "type": {
            "option": "u64"
          }
        }
      ]
    },
    {
      "name": "updateReputation",
      "discriminator": [134, 112, 220, 182, 42, 12, 157, 181],
      "accounts": [
        {
          "name": "agent",
          "writable": true
        },
        {
          "name": "oracle",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [111, 114, 97, 99, 108, 101]
              }
            ]
          }
        },
        {
          "name": "authority",
          "signer": true
        }
      ],
      "args": [
        {
          "name": "scoreAdd",
          "type": "u64"
        }
      ]
    },
    {
      "name": "deactivateAgent",
      "discriminator": [182, 148, 40, 125, 143, 47, 172, 85],
      "accounts": [
        {
          "name": "agent",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [97, 103, 101, 110, 116]
              },
              {
                "kind": "account",
                "path": "authority"
              },
              {
                "kind": "arg",
                "path": "name"
              }
            ]
          }
        },
        {
          "name": "authority",
          "signer": true
        }
      ],
      "args": [
        {
          "name": "name",
          "type": "string"
        }
      ]
    },
    {
      "name": "getAgent",
      "discriminator": [111, 17, 237, 10, 205, 40, 127, 219],
      "accounts": [
        {
          "name": "agent"
        }
      ],
      "args": []
    }
  ],
  "accounts": [
    {
      "name": "Agent",
      "discriminator": [245, 166, 178, 231, 149, 188, 171, 240]
    },
    {
      "name": "ReputationOracle",
      "discriminator": [189, 191, 255, 204, 90, 108, 223, 175]
    }
  ],
  "types": [
    {
      "name": "Agent",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "authority",
            "type": "pubkey"
          },
          {
            "name": "agentId",
            "type": {
              "array": [
                "u8",
                32
              ]
            }
          },
          {
            "name": "name",
            "type": "string"
          },
          {
            "name": "capabilities",
            "type": {
              "vec": "string"
            }
          },
          {
            "name": "pricingTier",
            "type": {
              "defined": {
                "name": "pricingTier"
              }
            }
          },
          {
            "name": "priceLamports",
            "type": "u64"
          },
          {
            "name": "reputationScore",
            "type": "u64"
          },
          {
            "name": "reputationCount",
            "type": "u32"
          },
          {
            "name": "registeredAt",
            "type": "i64"
          },
          {
            "name": "updatedAt",
            "type": "i64"
          },
          {
            "name": "isActive",
            "type": "bool"
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    },
    {
      "name": "ReputationOracle",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "authority",
            "type": "pubkey"
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    },
    {
      "name": "PricingTier",
      "type": {
        "kind": "enum",
        "variants": [
          {
            "name": "free"
          },
          {
            "name": "premium"
          },
          {
            "name": "enterprise"
          }
        ]
      }
    }
  ],
  "errors": [
    {
      "code": 6000,
      "name": "nameTooLong",
      "msg": "Name must be 64 characters or less"
    },
    {
      "code": 6001,
      "name": "tooManyCapabilities",
      "msg": "Too many capabilities (max 10)"
    },
    {
      "code": 6002,
      "name": "capabilityTooLong",
      "msg": "Each capability must be 32 characters or less"
    },
    {
      "code": 6003,
      "name": "unauthorized",
      "msg": "Unauthorized action"
    },
    {
      "code": 6004,
      "name": "agentNotFound",
      "msg": "Agent account not found"
    },
    {
      "code": 6005,
      "name": "agentAlreadyInactive",
      "msg": "Agent is already inactive"
    }
  ],
  "constants": []
};
