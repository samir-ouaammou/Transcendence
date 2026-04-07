```app/
├── globals.css                 # global styles (Tailwind base, resets, etc.)
│
├── layout.tsx                  # root layout (html, body, providers)
│
├── (frontend)/                 # frontend routes group (App Router)
│   ├── page.tsx                # landing page / redirect logic
│   │
│   ├── login/
│   │   └── page.tsx            # login UI
│   │
│   ├── register/
│   │   └── page.tsx            # register UI
│   │
│   ├── feed/
│   │   └── page.tsx            # home feed page
│   │
│   ├── chat/
│   │   ├── page.tsx            # chat list page
│   │   └── [id]/
│   │       └── page.tsx        # chat room (dynamic route)
│   │
│   └── components/
│       ├── Navbar.tsx          # navigation bar
│       ├── ChatBox.tsx         # chat container (messages + input)
│       └── Message.tsx         # single message component
│
├── api/                        # backend API (Next.js route handlers)
│   ├── auth/
│   │   ├── login/
│   │   │   └── route.ts        # login endpoint (JWT issue)
│   │   ├── register/
│   │   │   └── route.ts        # register endpoint
│   │   └── me/
│   │       └── route.ts        # get current user (JWT verify)
│   │
│   ├── chat/
│   │   ├── route.ts            # create / list chats
│   │   └── messages/
│   │       └── route.ts        # fetch chat messages
│   │
│   └── feed/
│       └── route.ts            # feed data endpoint
│
public/
├── file.svg                    # static asset
├── globe.svg                   # static asset
├── vercel.svg                  # static asset
└── window.svg                  # static asset
│
server/
└── socket.ts                   # socket.io / websocket server
│
prisma/
└── schema.prisma               # database schema (PostgreSQL)
│
lib/
├── auth.ts                     # auth helpers (JWT, headers)
├── api.ts                      # fetch/axios abstraction
└── socket.ts                   # websocket client
│
store/
├── auth.store.ts               # auth global state (Zustand)
└── chat.store.ts               # chat global state
│
middleware.ts                   # protect routes (auth guard)
│
README.md                       # project documentation
.gitignore                      # git ignored files
postcss.config.mjs              # PostCSS config
eslint.config.mjs               # ESLint rules
tsconfig.json                   # TypeScript config
package.json                    # dependencies & scripts
package-lock.json               # dependency lockfile
```
