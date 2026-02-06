import { NextRequest, NextResponse } from 'next/server';

const NVIDIA_API_KEY = process.env.NVIDIA_API_KEY || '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';
const NVIDIA_BASE_URL = 'https://integrate.api.nvidia.com/v1';

export async function POST(req: NextRequest) {
  try {
    const { spec } = await req.json();
    if (!spec) {
      return NextResponse.json({ error: 'No spec provided' }, { status: 400 });
    }

    const result = await generateProgram(spec);
    return NextResponse.json(result);
  } catch (error) {
    console.error('Generation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate program', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

async function generateProgram(spec: string): Promise<GenerationResult> {
  // Step 1: Generate IDL from spec
  const idlPrompt = `You are an expert Solana/Anchor developer.

Convert this program description into a valid Anchor IDL:

"""${spec}"""

Respond with ONLY valid JSON matching this Interface Description Language format:
{
  "version": "0.1.0",
  "name": "program_name_snake_case",
  "instructions": [
    {
      "name": "instructionName",
      "accounts": [
        { "name": "accountName", "isMut": boolean, "isSigner": boolean }
      ],
      "args": [
        { "name": "argName", "type": "u64|string|bool|pubkey|etc" }
      ]
    }
  ],
  "accounts": [
    {
      "name": "AccountName",
      "type": {
        "kind": "struct",
        "fields": [
          { "name": "fieldName", "type": "u64|string|bool|pubkey|etc" }
        ]
      }
    }
  ],
  "errors": [
    { "code": 6000, "name": "ErrorName", "msg": "Error description" }
  ]
}

Rules:
- "isMut": true if this account stores state changes
- "isSigner": true if user must sign this transaction
- Include System Program account when initializing accounts
- Use proper Anchor types (u64, String, Pubkey, bool)
- Mark authority pubkeys with proper constraints
- Include errors for common failure cases (unauthorized, invalid state, etc.)

Return ONLY JSON, no markdown formatting.`;

  const idlResponse = await callNvidiaAPI(idlPrompt, 2000);
  let idl: AnchorIDL;
  try {
    const idlText = extractJsonFromString(idlResponse);
    idl = JSON.parse(idlText);
  } catch (e) {
    throw new Error(`Failed to parse IDL: ${e instanceof Error ? e.message : 'Unknown error'}`);
  }

  // Step 2: Generate Rust code from IDL
  const rustCode = await generateRustCode(idl, spec);

  // Step 3: Generate security analysis
  const security = await generateSecurityAnalysis(rustCode, idl);

  // Step 4: Generate explanation
  const explanation = await generateExplanation(rustCode, spec);

  return {
    idl,
    rust: rustCode,
    explanation,
    security
  };
}

async function generateRustCode(idl: AnchorIDL, originalSpec: string): Promise<string> {
  const rustPrompt = `Generate valid Anchor Rust code from this IDL:

${JSON.stringify(idl, null, 2)}

Program description: ${originalSpec}

Requirements:
1. Start with: use anchor_lang::prelude::*;
2. Include declare_id! with a generated program ID
3. Implement all #[program] functions matching the IDL instructions
4. Add proper #[derive(Accounts)] structs with validation
5. Use #[account] for state structs
6. Add comments explaining each function
7. Include error definitions if needed
8. Add security checks (signer verification, ownership checks)

Rules:
- For Initialize instructions: use init constraint, payer, space calculation
- For state modifications: require proper authority checks
- Use has_one constraints where appropriate
- Add constraint annotations for validation
- Use checked_add/checked_sub for arithmetic

Return ONLY the Rust code, no markdown formatting.`;

  return callNvidiaAPI(rustPrompt, 4000);
}

async function generateSecurityAnalysis(rustCode: string, idl: AnchorIDL): Promise<SecurityAnalysis> {
  const securityPrompt = `Analyze this Solana Anchor program for security issues:

${rustCode}

Identify:
1. What security checks PASSED (signer verification, ownership checks, etc.)
2. Any WARNINGS (potential issues that should be reviewed)
3. Any CRITICAL issues (must fix before deployment)
4. Recommendations for improvement

Respond in this exact JSON format:
{
  "passed": ["Signer checks present", "Ownership verified", etc.],
  "warnings": ["Consider adding rate limiting", etc.],
  "critical": [],
  "recommendations": ["Add access control", etc.]
}`;

  const response = await callNvidiaAPI(securityPrompt, 1500);
  try {
    const jsonText = extractJsonFromString(response);
    return JSON.parse(jsonText);
  } catch {
    // Return default analysis if parsing fails
    return {
      passed: ['Basic structure in place'],
      warnings: ['Manual security review recommended'],
      critical: [],
      recommendations: ['Conduct thorough testing on devnet']
    };
  }
}

async function generateExplanation(rustCode: string, spec: string): Promise<string> {
  const explainPrompt = `Explain this Solana program in clear, simple language:

Original request: ${spec}

Program code:
${rustCode}

Provide:
1. What the program does (TL;DR)
2. Main features/instructions
3. Key accounts and their purposes
4. How a user interacts with it
5. Any risks or considerations

Keep it concise and helpful.`;

  return callNvidiaAPI(explainPrompt, 1000);
}

async function callNvidiaAPI(prompt: string, maxTokens: number): Promise<string> {
  const response = await fetch(`${NVIDIA_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${NVIDIA_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'moonshotai/kimi-k2.5',
      messages: [
        { role: 'system', content: 'You are an expert Solana/Anchor developer. Provide accurate, production-ready code.' },
        { role: 'user', content: prompt }
      ],
      max_tokens: maxTokens,
      temperature: 0.2,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`NVIDIA API error: ${response.status} ${errorText}`);
  }

  const data = await response.json();
  return data.choices[0]?.message?.content || '';
}

function extractJsonFromString(text: string): string {
  // Try to extract JSON from markdown code blocks or raw text
  const codeBlockMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (codeBlockMatch) {
    return codeBlockMatch[1].trim();
  }
  // Try to find JSON object/array
  const jsonMatch = text.match(/(\{[\s\S]*\}|\[[\s\S]*\])/);
  if (jsonMatch) {
    return jsonMatch[1].trim();
  }
  return text.trim();
}

// Type definitions
interface AnchorIDL {
  version: string;
  name: string;
  instructions: Instruction[];
  accounts: Account[];
  errors?: ErrorDef[];
}

interface Instruction {
  name: string;
  accounts: AccountMeta[];
  args: Arg[];
}

interface AccountMeta {
  name: string;
  isMut: boolean;
  isSigner: boolean;
}

interface Arg {
  name: string;
  type: string;
}

interface Account {
  name: string;
  type: {
    kind: string;
    fields: Field[];
  };
}

interface Field {
  name: string;
  type: string;
}

interface ErrorDef {
  code: number;
  name: string;
  msg: string;
}

interface SecurityAnalysis {
  passed: string[];
  warnings: string[];
  critical: string[];
  recommendations: string[];
}

interface GenerationResult {
  idl: AnchorIDL;
  rust: string;
  explanation: string;
  security: SecurityAnalysis;
}

export const runtime = 'edge';
