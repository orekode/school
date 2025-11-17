# Frontend Documentation Index

This directory contains comprehensive documentation of the React frontend architecture. All documents are located in the `/Users/orekode/Documents/school/` directory.

## Documents Overview

### 1. FRONTEND_ARCHITECTURE_OVERVIEW.md (24 KB, 885 lines)
**Most Comprehensive Guide**

Complete deep-dive into the frontend architecture covering:
- React setup and structure
- Project configuration (Vite, TypeScript)
- Directory structure and organization
- API integration patterns (Axios, interceptors)
- Jobs, Services, and Tutorials pages implementation
- Category display components
- State management (Context API, local state)
- Environment configuration
- Complete routing structure
- Data handling and flow
- Authentication flow
- Key dependencies
- UI/UX patterns
- Component overview
- TypeScript type system
- Build and development workflow
- Potential improvements

**Best for**: Understanding the complete system architecture

---

### 2. FRONTEND_QUICK_REFERENCE.md (7.3 KB, 286 lines)
**Quick Lookup Guide**

Fast reference for common tasks and patterns:
- Tech stack summary
- File structure at a glance
- Key patterns (listing pages, data fetching, auth)
- Complete route list
- API integration summary
- State management quick reference
- Styling system
- Development commands
- Common tasks (add pages, services, management pages)
- Common issues and solutions
- Testing flows
- Performance tips
- Next steps

**Best for**: Quick lookups while coding

---

### 3. FRONTEND_DATA_FLOW.md (26 KB, 470 lines)
**Visual Diagrams and Flow Charts**

ASCII diagrams showing:
- Application architecture overview
- Data fetching flow (example: Tutorials page)
- Authentication flow (login/signup/persistence)
- Listing pages flow (Jobs, Services, Tutorials)
- State management hierarchy
- API endpoint mapping (public and admin)
- Error handling flow

**Best for**: Understanding how data flows through the application

---

### 4. FRONTEND_INTEGRATION_STATUS.md (7.9 KB, 269 lines)
**Integration Status Report**

(Pre-existing document)
Status of frontend integration with backend

---

## Quick Navigation

### Want to understand...?

**How the app is structured?**
→ Read sections 1-2 of FRONTEND_ARCHITECTURE_OVERVIEW.md

**How to add a new page?**
→ Read "Common Tasks" section of FRONTEND_QUICK_REFERENCE.md

**How data flows from UI to API?**
→ Read FRONTEND_DATA_FLOW.md - Data Fetching Flow section

**How authentication works?**
→ Read FRONTEND_DATA_FLOW.md - Authentication Flow section
→ Or FRONTEND_ARCHITECTURE_OVERVIEW.md section 9

**What are the available routes?**
→ Read FRONTEND_ARCHITECTURE_OVERVIEW.md section 7 or FRONTEND_QUICK_REFERENCE.md Routes section

**How to fix a common issue?**
→ Read FRONTEND_QUICK_REFERENCE.md - Common Issues & Solutions

**The complete tech stack?**
→ Read FRONTEND_ARCHITECTURE_OVERVIEW.md section 1 or FRONTEND_QUICK_REFERENCE.md Tech Stack

**How state management works?**
→ Read FRONTEND_ARCHITECTURE_OVERVIEW.md section 5 or FRONTEND_DATA_FLOW.md State Management Hierarchy

**All API endpoints?**
→ Read FRONTEND_DATA_FLOW.md - API Endpoint Mapping section

---

## Key Insights Summary

### Technology Stack
- **React 19.2.0** with TypeScript 5.9.3
- **Vite 7.2.2** for fast builds
- **Tailwind CSS 4.1.17** for styling
- **React Router 7.9.5** for navigation
- **Axios 1.13.2** for HTTP requests
- **Lucide React** for icons

### Architecture Highlights
- Clean separation: Services, Components, Pages, Layouts
- Consistent patterns across listing pages (Jobs, Services, Tutorials)
- Authentication via React Context API
- API client with automatic token injection and 401 handling
- Responsive design with Tailwind CSS
- Full TypeScript support with strict mode

### API Integration
- Base URL: `http://localhost:8000/api/v1` (hardcoded, should use .env)
- Axios interceptors for authentication and error handling
- Consistent API response format with wrapper
- Service layer abstracts API calls
- 9 service modules for different features

### State Management
**Primary**: React Context API for authentication
**Secondary**: Local component state for UI
**Installed but not used**: Zustand, React Query

### Routing Structure
- Public routes under `/` layout
- Admin routes under `/admin` with sidebar layout
- 30+ routes total covering all features
- Responsive layouts for mobile and desktop

### Current Gaps
1. API URL is hardcoded (no .env support)
2. No protected route component
3. React Query and Zustand installed but not used
4. Limited form validation
5. No error boundaries

---

## Getting Started

### For New Developers
1. Read FRONTEND_QUICK_REFERENCE.md first (15 min)
2. Run the app: `npm install && npm run dev`
3. Explore the code structure mentioned in the Quick Reference
4. When you need details, reference FRONTEND_ARCHITECTURE_OVERVIEW.md

### For Understanding Specific Features
1. Identify the feature in FRONTEND_QUICK_REFERENCE.md Routes section
2. Check the page file location
3. Look at the service file it uses
4. Review data flow in FRONTEND_DATA_FLOW.md

### For Adding New Features
1. Read "Common Tasks" in FRONTEND_QUICK_REFERENCE.md
2. Follow the established patterns
3. Use existing services as templates
4. Reference TypeScript types from `/src/types/api.ts`

---

## File Locations

**Main Files**:
- App Router: `/src/App.tsx`
- Auth Context: `/src/contexts/AuthContext.tsx`
- API Client: `/src/lib/api.ts`
- Type Definitions: `/src/types/api.ts`

**Listing Pages**:
- `/src/pages/Tutorials.tsx`
- `/src/pages/Services.tsx`
- `/src/pages/Jobs.tsx`

**Services** (API layer):
- `/src/services/tutorialService.ts`
- `/src/services/serviceService.ts`
- `/src/services/jobService.ts`
- (Plus 6 more services)

**Shared Components**:
- `/src/components/Nav.tsx` (Navigation)
- `/src/components/LoadingSpinner.tsx`
- `/src/components/ErrorMessage.tsx`
- `/src/components/Footer.tsx`

**Layouts**:
- `/src/layouts/Root.tsx` (Main layout)
- `/src/layouts/AdminLayout.tsx` (Admin dashboard)

**Admin Pages**:
- `/src/pages/admin/Dashboard.tsx`
- `/src/pages/admin/JobsManagement.tsx`
- `/src/pages/admin/TutorialsManagement.tsx`
- (Plus 10+ more admin pages)

---

## API Configuration

**Current**:
```typescript
// /src/lib/api.ts
const api = axios.create({
  baseURL: 'http://localhost:8000/api/v1',
  // ...
});
```

**Should be** (with .env):
```typescript
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  // ...
});
```

And create `.env.local`:
```
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

---

## Component Patterns

### Listing Page Pattern
Used by: Jobs, Services, Tutorials pages
```
1. useState for items, loading, error, filters
2. useEffect with dependencies on filters/search
3. Service call with params
4. Error/Loading states
5. Render with category buttons and grid/list
```

### Data Fetching Pattern
```typescript
try {
  setLoading(true);
  const response = await service.getAll(params);
  setItems(response.data);
  setError('');
} catch (err) {
  setError(err.message);
} finally {
  setLoading(false);
}
```

### Authentication Usage
```typescript
const { user, isAuthenticated, isAdmin, login, logout } = useAuth();
```

---

## Development Commands

```bash
npm install        # Install dependencies
npm run dev        # Start dev server (port 5173)
npm run build      # Build for production
npm run lint       # Run ESLint
npm run preview    # Preview production build
```

**Requirements**:
- Node.js (latest LTS)
- Backend running on `http://localhost:8000`

---

## Document Statistics

| Document | Size | Lines | Purpose |
|----------|------|-------|---------|
| FRONTEND_ARCHITECTURE_OVERVIEW.md | 24 KB | 885 | Complete reference |
| FRONTEND_DATA_FLOW.md | 26 KB | 470 | Visual diagrams |
| FRONTEND_QUICK_REFERENCE.md | 7.3 KB | 286 | Quick lookup |
| FRONTEND_INTEGRATION_STATUS.md | 7.9 KB | 269 | Status report |
| **Total** | **65 KB** | **1910** | **Complete documentation** |

---

## Last Updated
November 16, 2025

## Documentation Scope
Covers frontend application version with:
- React 19.2.0
- TypeScript 5.9.3
- Vite 7.2.2
- Tailwind CSS 4.1.17
- 30+ routes
- 9 API service modules
- 4+ main listing pages
- 15+ admin management pages

---

## Contributing to This Documentation

When updating the frontend:
1. Update relevant documentation sections
2. Keep code examples current
3. Update the "Last Updated" date
4. Add new patterns to FRONTEND_QUICK_REFERENCE.md
5. Add new API endpoints to FRONTEND_DATA_FLOW.md

---

## Support

For questions about:
- **Architecture decisions**: See FRONTEND_ARCHITECTURE_OVERVIEW.md
- **How to do X**: See FRONTEND_QUICK_REFERENCE.md
- **How data flows**: See FRONTEND_DATA_FLOW.md
- **Current status**: See FRONTEND_INTEGRATION_STATUS.md

