
### Directory Structure

```
Transcendence/
├── Project/                       # Application root
│   ├── app/
│   │   ├── (frontend)/            # All UI routes (Next.js App Router)
│   │   │   ├── (auth)/            # Login, Register, 2FA, Forgot/Reset password
│   │   │   └── feed/              # Protected app pages
│   │   │       ├── page.tsx       # Home feed
│   │   │       ├── pin/[id]/      # Pin detail page
│   │   │       ├── board/[id]/    # Board detail page
│   │   │       ├── profile/       # User profiles
│   │   │       ├── message/       # Real-time messaging
│   │   │       ├── notifications/ # Notification centre
│   │   │       └── settings/      # Account, 2FA, privacy settings
│   │   └── api/                   # REST API route handlers
│   │       ├── auth/              # Auth endpoints (login, register, 2FA, OAuth)
│   │       ├── pins/              # Pin CRUD
│   │       ├── boards/            # Board CRUD
│   │       ├── chat/              # Conversations & messages
│   │       ├── friends/           # Friend requests & relations
│   │       ├── notifications/     # Notification fetch & cleanup
│   │       ├── public/            # API-key-secured public endpoints
│   │       └── user/              # User update, email, password, delete
│   ├── components/                # Shared React components
│   ├── lib/                       # Utility modules (JWT, Prisma, Pusher, OAuth…)
│   ├── hooks/                     # Custom React hooks
│   ├── prisma/
│   │   └── schema.prisma          # Full database schema
│   ├── devops/
│   │   ├── logstash/pipeline/     # Logstash pipeline config
│   │   └── setup-elk.sh           # ELK bootstrap script (ILM, index template, Kibana)
│   ├── server.js                  # Custom HTTP + Socket.io server
│   ├── otel-config.js             # Logstash structured logger
│   ├── docker-compose.yml         # Full stack orchestration
│   └── Dockerfile                 # Multi-stage production image
└── Subject/
    └── subject.pdf                # Project specification
```
