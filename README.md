# Full-Stack Take-Home Assignment

This repository contains two **independent applications** built as part of a technical assessment:

1. **Frontend**: Interactive Event Seating Map (React + TypeScript)
2. **Backend**: User Data API with Advanced Caching (Express.js + TypeScript)

 **Important**: These applications are **NOT connected** to each other. They are separate projects for different assignments and can run independently.

## Quick Start

### Backend Setup

```bash
cd backend
npm install
npm run dev
```

The API will be available at `http://localhost:5000`

### Frontend Setup

```bash
cd frontend
pnpm install
pnpm dev
```

The application will be available at `http://localhost:5173`

## Project Structure

```
.
├── backend/           # Express.js API with caching & rate limiting
│   ├── src/
│   │   ├── config/           # Configuration files
│   │   │   └── index.ts      # App config (port, CORS, cache settings)
│   │   │
│   │   ├── data/             # Data layer
│   │   │   └── mockUsers.ts  # Mock user data
│   │   │
│   │   ├── middleware/       # Express middleware
│   │   │   ├── rateLimitMiddleware.ts  # Rate limiting
│   │   │   └── errorHandler.ts         # Global error handler
│   │   │
│   │   ├── routes/           # API routes
│   │   │   ├── userRoutes.ts   # User endpoints (/users)
│   │   │   └── cacheRoutes.ts  # Cache endpoints (/cache)
│   │   │
│   │   ├── services/         # Business logic
│   │   │   └── userService.ts  # User CRUD operations
│   │   │
│   │   ├── types/            # TypeScript types
│   │   │   └── index.ts      # Shared type definitions
│   │   │
│   │   ├── cache.ts          # LRU cache implementation
│   │   ├── rateLimiter.ts    # Token bucket rate limiter
│   │   ├── requestQueue.ts   # Request coalescing queue
│   │   └── index.ts          # Main application entry point
│   │
│   ├── .env                  # Environment variables
│   ├── package.json          # Dependencies
│   ├── tsconfig.json         # TypeScript configuration
│   ├── README.md             # Backend documentation
│   └── STRUCTURE.md          # Folder structure guide
│
└── frontend/          # React seating map application
    ├── public/
    │   └── venue.json        # Venue and seat data
    │
    ├── src/
    │   ├── components/       # React components
    │   │   ├── SeatMap.tsx
    │   │   ├── SeatDetails.tsx
    │   │   ├── SelectionSummary.tsx
    │   │   └── Legend.tsx
    │   │
    │   ├── hooks/            # Custom React hooks
    │   │   ├── useVenueData.ts      # Venue data fetching
    │   │   └── useSelectedSeats.ts  # Selection state
    │   │
    │   ├── utils/            # Utility functions
    │   │   └── pricing.ts    # Price calculations
    │   │
    │   ├── types.ts          # TypeScript type definitions
    │   ├── App.tsx           # Main application component
    │   ├── main.tsx          # Application entry point
    │   └── index.css         # Global styles (Tailwind)
    │
    ├── tailwind.config.js    # Tailwind CSS configuration
    ├── postcss.config.js     # PostCSS configuration
    ├── package.json          # Dependencies
    ├── tsconfig.json         # TypeScript configuration
    └── README.md             # Frontend documentation
```

##  Important: Applications Are Independent

**The backend and frontend do NOT communicate with each other.**

- **Backend**: Manages user data via REST API (port 5000)
- **Frontend**: Displays venue seating from local JSON file (port 5173)
- **No connection**: They can run independently or together

### Why Separate?
These were built for two different take-home assignments:
1. Backend assignment: User data API with caching
2. Frontend assignment: Interactive seating map

## Backend Features

- **LRU Cache**: Least Recently Used cache with 60-second TTL
- **Rate Limiting**: Token bucket algorithm (10 req/min, 5 burst/10s)
- **Request Queue**: Prevents duplicate concurrent database calls
- **Cache Statistics**: Real-time performance monitoring
- **TypeScript**: Full type safety with strict mode

### Backend API Endpoints

- `GET /users/:id` - Retrieve user data with caching
- `POST /users` - Create new user
- `GET /cache-status` - View cache statistics
- `DELETE /cache` - Clear cache

## Frontend Features

- **Interactive Seating Map**: SVG-based with 60fps performance
- **Seat Selection**: Up to 8 seats via mouse or keyboard
- **Persistent State**: LocalStorage integration
- **Full Accessibility**: ARIA labels and keyboard navigation
- **Responsive Design**: Desktop and mobile support
- **TypeScript**: Strict mode enabled

### Frontend Technologies

- React 19
- TypeScript (strict mode)
- Vite (build tool)
- Tailwind CSS (utility-first styling)
- CSS Modules (existing components)

## Testing

### Backend Testing

```bash
cd backend

# Test caching effect
curl http://localhost:5000/users/1  # Cache miss (~200ms)
curl http://localhost:5000/users/1  # Cache hit (<5ms)

# Test rate limiting
for i in {1..15}; do curl http://localhost:5000/users/1; done

# View cache statistics
curl http://localhost:5000/cache-status
```

### Frontend Testing

1. Open `http://localhost:5173` in your browser
2. Click on seats to select (max 8)
3. Use Tab + Enter/Space for keyboard navigation
4. Reload page to verify selection persistence
5. Test on mobile viewport (responsive design)

## Development Commands

### Backend

```bash
npm run dev      # Start development server with hot reload
npm run build    # Compile TypeScript to JavaScript
npm start        # Run production build
npm run lint     # Run ESLint
npm run format   # Format code with Prettier
```

### Frontend

```bash
pnpm dev         # Start development server
pnpm build       # Build for production
pnpm preview     # Preview production build
pnpm lint        # Run ESLint
pnpm format      # Format code with Prettier
```

## Architecture Highlights

### Backend Architecture

**Caching Strategy**: LRU cache with doubly-linked list provides O(1) get/set operations. Background cleanup task runs every 10 seconds to remove stale entries, preventing memory leaks.

**Rate Limiting**: Token bucket algorithm with dual-layer protection allows burst traffic while preventing abuse. Time-based refill mechanism provides smooth rate limiting.

**Request Coalescing**: When multiple concurrent requests arrive for the same resource, only one database call is made. Other requests wait and share the result, preventing cache stampede.

### Frontend Architecture

**Component Design**: Modular components with single responsibilities. Custom hooks encapsulate complex logic (data fetching, selection state) for reusability and testability.

**Performance**: SVG rendering with React's virtual DOM ensures smooth 60fps interactions. Memoized callbacks and efficient state updates minimize re-renders.

**Accessibility**: Full WCAG 2.1 AA compliance with semantic HTML, ARIA attributes, keyboard navigation, and focus management.

## Trade-offs & Considerations

### Backend

- **In-Memory vs Redis**: In-memory caching is simple and fast but doesn't scale across multiple server instances. Production systems should use Redis for shared cache state.
- **Rate Limiting Granularity**: Per-IP limiting is simple but problematic behind proxies. Production should use authenticated user IDs.

### Frontend

- **SVG vs Canvas**: SVG chosen for accessibility and ease of development. Canvas with WebGL would be faster for 50,000+ seats but harder to make accessible.
- **State Management**: React hooks are sufficient for this scope. Larger applications would benefit from Redux/Zustand.

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (iOS Safari, Chrome Mobile)

## TypeScript Configuration

Both projects use TypeScript strict mode:
- `strict: true`
- `noImplicitAny: true`
- `strictNullChecks: true`
- `noUnusedLocals: true`
- `noUnusedParameters: true`

## Documentation

Detailed documentation for each project is available in their respective README files:
- [Backend README](./backend/README.md)
- [Frontend README](./frontend/README.md)


