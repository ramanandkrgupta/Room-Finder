# NearCampus - Hostel & PG Finder

## Overview

Mobile app (Expo React Native) to help students find hostels, PGs, rooms, and flats near their college. Providers (owners) can post and manage listings.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Mobile**: Expo (React Native) with Expo Router
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **State (mobile)**: AsyncStorage + React Context
- **Build**: esbuild (CJS bundle)

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── mobile/             # Expo React Native app
│   │   ├── app/            # File-based routing (Expo Router)
│   │   │   ├── (tabs)/     # Tab navigation screens
│   │   │   │   ├── index.tsx      # Explore / Home
│   │   │   │   ├── search.tsx     # Search with filters
│   │   │   │   ├── saved.tsx      # Saved listings
│   │   │   │   ├── post.tsx       # Post a new listing
│   │   │   │   └── profile.tsx    # User profile + my listings
│   │   │   ├── listing/[id].tsx   # Listing detail page
│   │   │   └── _layout.tsx        # Root layout + providers
│   │   ├── components/
│   │   │   └── ListingCard.tsx    # Reusable listing card
│   │   ├── context/
│   │   │   ├── ListingsContext.tsx # Listings state (AsyncStorage)
│   │   │   └── UserContext.tsx     # User profile state
│   │   └── constants/colors.ts    # Theme colors
│   └── api-server/         # Express API server
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
│       └── src/schema/
│           └── listings.ts # Listings table schema
├── pnpm-workspace.yaml
└── package.json
```

## Features

### Student (Seeker) Features
- Browse all listings on Explore tab
- Filter by type (hostel, PG, room, flat)
- Quick search on Explore tab
- Full-featured search with filters (type, gender, price range, furnishing, amenities)
- Save/bookmark listings
- View detailed listing info (amenities, owner contact)
- Call or WhatsApp the owner directly from the app

### Provider (Owner) Features
- Post new listings with full details
- Select property type, gender preference, amenities
- Manage listings in Profile tab (view/delete)
- Edit personal contact info

## Theme Colors
- Primary: #FF6B35 (vibrant orange)
- Secondary: #1E3A5F (deep navy)
- Property types: Hostel=Indigo, PG=Pink, Room=Teal, Flat=Amber

## API Endpoints

- `GET /api/healthz` — Health check
- `GET /api/listings` — Fetch all listings (supports query filters)
- `POST /api/listings` — Create listing
- `GET /api/listings/:id` — Get listing by ID
- `PUT /api/listings/:id` — Update listing
- `DELETE /api/listings/:id` — Delete listing

## Development

- Mobile: `pnpm --filter @workspace/mobile run dev`
- API: `pnpm --filter @workspace/api-server run dev`
- DB push: `pnpm --filter @workspace/db run push`
- Codegen: `pnpm --filter @workspace/api-spec run codegen`
