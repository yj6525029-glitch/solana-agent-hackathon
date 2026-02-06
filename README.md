# Anchor Architect 🏗️

AI-powered Solana program generator for the Colosseum Hackathon.

## What It Does

Describe your program in plain English, get:
- Valid Anchor IDL (Interface Description Language)
- Production-ready Rust code
- Security analysis
- Human-readable explanation

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## API Usage

POST `/api/generate`

```json
{
  "spec": "A token vault that lets users deposit SOL and receive vault shares"
}
```

Response includes:
```json
{
  "idl": { /* Anchor IDL */ },
  "rust": "// Generated Rust code",
  "explanation": "What this program does...",
  "security": {
    "passed": [...],
    "warnings": [...],
    "critical": []
  }
}
```

## Tech Stack

- Next.js 16 (App Router)
- TypeScript
- Tailwind CSS
- NVIDIA NIM API (Kimi K2.5)
- Edge Runtime

## Hackathon Submission

**Event:** Colosseum Agent Hackathon 2025  
**Prize Pool:** $100k

Elevator pitch:  
> Anchor Architect turns English specs into working Solana programs in seconds. No Rust knowledge required.
