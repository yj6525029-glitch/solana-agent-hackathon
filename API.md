# Anchor Architect API

## Endpoints

### POST /api/generate
Convert spec to full program.

**Request:**
```json
{
  "spec": "A counter program that stores a number and lets users increment it",
  "options": {
    "includeTests": true,
    "includeClient": true
  }
}
```

**Response:**
```json
{
  "idl": { /* IDL JSON */ },
  "rust": "// Program code",
  "explanation": "This program...",
  "security": {
    "passed": ["Signer checks", "Ownership verification"],
    "warnings": ["Consider adding rate limiting"],
    "critical": []
  }
}
```

### POST /api/idl
Generate IDL only.

### POST /api/security
Analyze code for security issues.

### POST /api/explain
Explain code in plain English.

---

## Architecture

```
User Input → IDL Generator → Rust Generator → Security Check → Explainer
                ↓                ↓               ↓              ↓
            Validate         Compile        Analyze       Summarize
```

## Token Budget

| Step | Est. Tokens | Notes |
|------|-------------|-------|
| Spec → IDL | 1,000 | One-shot generation |
| IDL → Rust | 2,000 | With comments |
| Security check | 800 | Quick analysis |
| Explanation | 500 | Human summary |
| **Total** | **~4,300** | Well under 40 RPM limit |

## Rate Limit Strategy
- Sequential processing (not parallel)
- Cache results (same spec = cached response)
- Stream partial results if possible
