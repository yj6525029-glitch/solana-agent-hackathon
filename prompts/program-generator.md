# Program Generator Prompts

## Prompt 1: Spec → IDL

```
You are an expert Solana developer. Convert the following natural language program description into a proper Anchor IDL (Interface Description Language).

USER INPUT:
{{user_spec}}

OUTPUT FORMAT (JSON):
{
  "version": "0.1.0",
  "name": "program_name",
  "instructions": [
    {
      "name": "instructionName",
      "accounts": [
        { "name": "accountName", "isMut": boolean, "isSigner": boolean }
      ],
      "args": [
        { "name": "argName", "type": "type" }
      ]
    }
  ],
  "accounts": [
    { "name": "AccountName", "type": { "kind": "struct", "fields": [...] } }
  ],
  "errors": [
    { "code": 6000, "name": "ErrorName", "msg": "Error message" }
  ]
}

RULES:
1. Infer data types from context (u64 for numbers, String for text, Pubkey for addresses)
2. Mark accounts as isMut=true if they store state changes
3. Mark accounts as isSigner=true if user must sign
4. Include system_program as account when needed
5. Generate minimal but functional IDL
```

## Prompt 2: IDL → Rust Program

```
Generate Anchor Rust code from this IDL:

{{idl_json}}

REQUIREMENTS:
1. Use anchor_lang::prelude::*
2. Include all accounts structs with proper #[derive(Accounts)]
3. Implement all instructions with basic validation
4. Add comments explaining each function
5. Include security assertions (ownership, signer checks)

OUTPUT FORMAT:
use anchor_lang::prelude::*;

declare_id!("Fg6PaFpoGXkYsidMpWTK6W2BeZ7FEfcYkg476zPFsLnS");

#[program]
pub mod {{program_name}} {
    use super::*;
    
    // Instruction implementations with comments
}

// Account structs
// Error definitions
```

## Prompt 3: Security Checklist Generator

```
Analyze this Solana program for security issues:

{{rust_code}}

OUTPUT CHECKLIST:
## Security Review

### ✅ Passed
- [ ] Reentrancy guards
- [ ] Account ownership verification
- [ ] Signer checks
- [ ] Integer overflow protection

### ⚠️ Warnings
- List potential issues with line numbers

### ❌ Critical
- List must-fix issues with severity

### Recommendations
- Suggested improvements
```

## Prompt 4: Natural Language Explainer

```
Explain this Solana program to a beginner developer:

{{rust_code}}

EXPLAIN:
1. What this program does (one sentence)
2. Main features/functions
3. Key accounts and their purposes
4. How a user would interact with it
5. Any risks or considerations
```
