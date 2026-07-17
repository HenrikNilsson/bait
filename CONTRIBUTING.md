# Contributing to BAIT

Thank you for your interest in contributing! This document provides guidelines and instructions for contributing.

## Development Setup

### Prerequisites

- Node.js 22.22.1+ (or Docker)
- bash (for tests)
- jq (for tests)

### Getting Started

```bash
# Clone the repository
git clone <repository-url>
cd bait

# Install dependencies
make install

# Start development server
make dev
```

Or with Docker:

```bash
make docker-up
```

## Development Workflow

### Running Tests

```bash
# Run all tests
make test

# Run only API tests
make test-api

# Run only flow tests
make test-flows
```

### Code Style

- Use ES modules (import/export)
- 2 spaces for indentation (except Makefiles: tabs)
- Consistent error handling patterns
- No hardcoded values - use environment variables
- Add comments for security-relevant code

### Commit Messages

- Use clear, descriptive commit messages
- Start with a verb in imperative mood (e.g., "Add", "Fix", "Update")
- Keep subject line under 72 characters
- Reference issue numbers when applicable

## Adding New Authentication Patterns

### 1. Create the Router

Create a new file in `app/src/routes/`:

```javascript
import { Router } from "express"

const router = Router()

// Endpoints here

export default router
```

### 2. Register the Router

Add the router to `app/src/routes/index.js`:

```javascript
import myNewPattern from "./myNewPattern.js"

// In the mount function:
app.use(myNewPattern.router)
```

### 3. Add HTML Template

Either inline in the router or reference a static file.

### 4. Create Client-Side JavaScript

Create a new file in `app/src/routes/` for the client-side logic.

### 5. Add Tests

Add API tests to `app/test/test-api.sh`:
- Positive test case (valid request)
- Negative test case(s) (invalid/missing data)
- Edge case test(s) if applicable

Add flow tests to `app/test/test-flows.sh`:
- Complete authentication flow test

### 6. Update Documentation

- Add to README.md in the appropriate category
- Document API endpoints
- Document configuration options

## Security Considerations

When adding authentication patterns:

- **Document vulnerabilities**: If demonstrating a vulnerable pattern, clearly mark it as such
- **Include mitigation**: Show both vulnerable and secure implementations
- **Use educational comments**: Explain why certain patterns are insecure
- **Never use in production**: Ensure it's clear this is for learning purposes

### Vulnerable Patterns

If demonstrating a vulnerability:
1. Add clear warnings in the UI
2. Show the attack vector
3. Show the proper fix
4. Explain the security implications

## Testing Requirements

All new endpoints must have:

1. **Positive test**: Verify the endpoint works correctly
2. **Negative test(s)**: Verify proper error handling
3. **Edge case test(s)**: Verify boundary conditions

### Test File Structure

```bash
# API tests (test-api.sh)
echo "--- Endpoint Name ---"
# Test description
resp=$(curl -s -w "%{http_code}" ...)
if echo "$resp" | grep -q "expected"; then
  pass "Test passed message"
else
  fail "Test failed message"
fi
```

## Project Structure

```
bait/
├── app/
│   ├── src/
│   │   ├── server.js           # Entry point
│   │   ├── routes/             # Express routers + client JS
│   │   ├── middleware/          # Custom middleware
│   │   └── helpers/            # Utility functions
│   ├── public/                 # Static files
│   ├── test/                   # Test scripts
│   └── Dockerfile
├── docker-compose.yml
├── Makefile
└── README.md
```

## Questions?

Feel free to open an issue for any questions about contributing.
