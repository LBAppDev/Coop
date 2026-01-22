# Crisis Command

## Overview

Crisis Command is a real-time multiplayer browser-based cooperative simulation game designed for 3-8 players. Players collectively manage a city emergency coordination center during escalating disasters, with each player controlling a specialized role (Energy, Health, Security, Communications, Infrastructure, Finance) with partial, delayed, or distorted information. The game emphasizes communication, uncertainty, and systemic failure through abstract dashboards rather than realistic maps, with sessions lasting 10-25 minutes across timed rounds.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state, React hooks for local state
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom dark utilitarian theme (CSS variables for theming)
- **Charts**: Recharts for role-specific data visualization
- **Animations**: Framer Motion for smooth transitions
- **Build Tool**: Vite with React plugin

### Backend Architecture
- **Runtime**: Node.js with TypeScript (tsx for development)
- **Framework**: Express 5
- **Real-time Communication**: WebSocket (ws library) on `/ws` path for game state synchronization
- **API Pattern**: REST endpoints for lobby management, WebSocket for live game updates
- **Build**: esbuild for production bundling

### Data Storage
- **Database**: PostgreSQL with Drizzle ORM
- **Schema Location**: `shared/schema.ts` (shared between client and server)
- **Migrations**: Drizzle Kit with `db:push` command
- **Tables**: `lobbies` (game sessions), `players` (participants with roles)

### Game State Management
- Server maintains authoritative game state in memory (`activeGames` Map)
- Game phases: crisis → discussion → decision → resolution → drift
- Each phase has timed duration; state broadcasts to all connected clients
- Role-based information asymmetry implemented through selective state distribution

### Project Structure
```
client/           # React frontend application
  src/
    components/   # UI components including role dashboards
    hooks/        # Custom hooks (use-game.ts manages WebSocket + game state)
    pages/        # Route components (Lobby, Dashboard, GameRoot)
    lib/          # Utilities and query client
server/           # Express backend
  routes.ts       # API endpoints and WebSocket handling
  storage.ts      # Database abstraction layer
  db.ts           # Drizzle database connection
shared/           # Shared types and schemas
  schema.ts       # Drizzle schema + game types
  routes.ts       # API route definitions with Zod validation
```

## External Dependencies

### Database
- PostgreSQL (required, connection via `DATABASE_URL` environment variable)
- Drizzle ORM for type-safe database operations
- connect-pg-simple for session storage capability

### Real-time Communication
- Native WebSocket (ws library) for multiplayer synchronization
- Protocol: wss:// in production, ws:// in development

### UI Framework
- Radix UI primitives for accessible components
- Lucide React for iconography
- Recharts for data visualization
- Framer Motion for animations

### Development Tools
- Vite with HMR for frontend development
- Replit-specific plugins (runtime error overlay, cartographer, dev banner)
- TypeScript with strict mode enabled