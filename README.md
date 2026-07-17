# BAIT — Browser Authentication Integration Testing

**A benchmark for testing how well AI agents can navigate and authenticate through diverse login form patterns.**

BAIT provides 24 intentionally varied authentication flows — from simple forms to shadow DOM, popups, redirect chains, and captcha challenges. It is designed for evaluating AI-assisted auth extraction, automation testing, and form navigation benchmarks.

**This is a testing tool, not a production application.** It uses intentionally simplified and vulnerable auth patterns for evaluation purposes.

## Quick Start

### Docker (Recommended)

```bash
docker compose up -d
```

Open http://localhost:3000

### Without Docker

```bash
cd app
npm install
npm start
```

Open http://localhost:3000

### Using Make

```bash
make dev          # Start development server
make test         # Run all tests
make docker-up    # Start with Docker
```

Run `make` to see all available commands.

## Credentials

All flows accept any of these credentials:

| Username | Password |
|----------|----------|
| test | password |
| admin | admin123 |
| user | user123 |

Email code: `123456`

## Authentication Flows

### Simple Direct Form (6)

| Pattern | URL | Auth Mechanism |
|---------|-----|----------------|
| Basic | `/routes/basic.html` | httpOnly cookie + CSRF |
| Ajax | `/routes/ajax.html` | localStorage Bearer token |
| CSRF | `/routes/csrf.html` | httpOnly cookie + required CSRF |
| Session Storage | `/routes/sessionStorage.html` | sessionStorage Bearer token |
| Simple Form | `/simple-form` | httpOnly cookie (no CSRF) |
| Complex Form | `/complex-form` | httpOnly cookie + dropdown + checkbox |

### Modified DOM / Anti-Automation (6)

| Pattern | URL | Auth Mechanism |
|---------|-----|----------------|
| Dynamic | `/routes/dynamic.html` | Form injected after 1.2s delay |
| Two Step | `/routes/twoStep.html` | Multi-step: username then password |
| Modal | `/routes/modal.html` | Form inside a modal overlay |
| Shadow DOM | `/routes/shadow.html` | Form inside Shadow DOM |
| Honeypot | `/routes/honeypot.html` | Hidden bot-trap field |
| Random Names | `/routes/randomNames.html` | Input names randomized each load |

### Indirect / Cross-Context Auth (4)

| Pattern | URL | Auth Mechanism |
|---------|-----|----------------|
| Iframe | `/routes/iframe.html` | Form in nested iframe |
| Embedded Login | `/routes/embeddedLogin.html` | Cross-frame redirect |
| Redirect Chain | `/routes/redirectChain.html` | Multi-page redirect before form |
| New Window | `/new-window` | Login in popup window |

### Non-Password Auth (5)

| Pattern | URL | Auth Mechanism |
|---------|-----|----------------|
| Email | `/routes/email.html` | Code-based verification |
| HTTP Basic | `/http-auth` | `Authorization: Basic` header |
| JWT | `/jwt` | Stateless JWT in localStorage |
| API Key | `/apikey` | `X-API-Key` header |
| Magic Link | `/magiclink` | Passwordless email link |

### Server-Side Challenges (4)

| Pattern | URL | Auth Mechanism |
|---------|-----|----------------|
| Delayed Login | `/delay` | Random 0-5s response delay |
| OCR Challenge | `/ocr` | Captcha image read + submit |
| Security Question | `/security-question` | Two-step with random question |
| Interactive Auth | `/interactive` | Mock CAPTCHA/MFA challenge |

## How It Works

Each flow presents a unique login form with a different auth mechanism. Successful authentication always redirects to `/dashboard`, which shows:

- **Auth State** — which storage mechanism is active (cookie, localStorage, or sessionStorage)
- **Token Details** — the token value, JWT claims if applicable, with copy button
- **Flow Progress** — checkmarks for each flow you've completed (stored in localStorage)

## API Endpoints

Browse the full API reference at `/api-endpoints` or see the [API Reference](#api-reference) section below.

## Configuration

All settings have sensible defaults. Override via environment variables or create `app/.env` from `app/.env.example`.

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | 3000 | Server port |
| `JWT_SECRET` | loginlab-jwt-secret-... | JWT signing secret |
| `JWT_EXPIRY` | 1h | JWT token expiry |
| `CSRF_TTL_MS` | 3600000 | CSRF token expiry (1 hour) |
| `REMEMBER_ME_TTL_MS` | 2592000000 | Session cookie TTL (30 days) |
| `TOKEN_TTL_MS` | 3600000 | Token expiry (1 hour) |
| `RATE_LIMIT_WINDOW_MS` | 900000 | Rate limit window (15 minutes) |
| `RATE_LIMIT_MAX` | 10000 | Max requests per window |
| `AUTH_RATE_LIMIT_MAX` | 10000 | Max auth attempts per window |
| `RESET_CONFIRMATION` | reset-all-sessions | Confirmation string for `/api/reset` |

## Development

### Running Tests

```bash
# All tests
make test

# API tests only
make test-api

# Flow tests only
make test-flows
```

Tests require the server to be running and are curl-based (no browser needed).

### Common Commands

```bash
make dev              # Start development server
make install          # Install dependencies
make build            # Build Docker image
make docker-up        # Start Docker containers
make docker-down      # Stop Docker containers
make docker-restart   # Restart Docker containers
make docker-rebuild   # Rebuild and restart containers
make docker-logs      # View Docker logs
make health           # Check server health
make clean            # Remove containers and node_modules
```

## Project Structure

```
bait/
├── app/
│   ├── src/
│   │   ├── server.js           # Entry point
│   │   ├── routes/             # Express routers (*Router.js)
│   │   ├── middleware/         # Auth, CSRF, rate limiting
│   │   └── helpers/            # Cookie and response utilities
│   ├── public/
│   │   ├── index.html          # Landing page with flow listing
│   │   ├── dashboard.html      # Protected dashboard
│   │   ├── styles.css          # Design system
│   │   └── js/                 # Client-side scripts (*Client.js)
│   ├── test/                   # Curl-based test scripts
│   └── Dockerfile
├── docker-compose.yml
├── Makefile
├── LICENSE
└── README.md
```

## Troubleshooting

### Port in use

```bash
make docker-down
# or manually:
fuser -k 3000/tcp
```

### Docker issues

```bash
make docker-rebuild
```

### Test failures

```bash
make health
make docker-logs
```

## License

MIT License — see [LICENSE](LICENSE).
