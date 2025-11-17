# Frontend Quick Reference Guide

## Tech Stack
- **React 19.2.0** - UI Framework
- **TypeScript 5.9.3** - Type Safety
- **Vite 7.2.2** - Build Tool
- **Tailwind CSS 4.1.17** - Styling
- **Axios 1.13.2** - HTTP Client
- **React Router 7.9.5** - Navigation
- **Lucide React 0.553.0** - Icons

## File Structure at a Glance

```
src/
├── App.tsx                    # Router setup
├── main.tsx                   # Entry point
├── index.css                  # Global styles
├── components/                # Reusable UI components
│   ├── Nav.tsx               # Navigation bar
│   ├── Footer.tsx
│   ├── LoadingSpinner.tsx
│   └── ErrorMessage.tsx
├── contexts/                  # State management
│   └── AuthContext.tsx        # Authentication context
├── layouts/                   # Page wrappers
│   ├── Root.tsx              # Main layout
│   └── AdminLayout.tsx       # Dashboard layout
├── pages/                     # Page components
│   ├── Jobs.tsx              # Jobs listing
│   ├── Services.tsx          # Services listing
│   ├── Tutorials.tsx         # Tutorials listing
│   ├── [Form pages...]
│   └── admin/                # Admin pages
│       ├── Dashboard.tsx
│       ├── JobsManagement.tsx
│       ├── [Management pages...]
├── services/                  # API service layer
│   ├── jobService.ts
│   ├── tutorialService.ts
│   ├── serviceService.ts
│   └── [Other services...]
├── lib/                       # Utilities
│   └── api.ts                # Axios config with interceptors
└── types/                     # TypeScript types
    └── api.ts                # All API types
```

## Key Patterns

### Listing Pages Pattern (Jobs, Services, Tutorials)
1. Setup state for items, loading, error, filters
2. Create categories array
3. Use useEffect to fetch when filters change
4. Render category buttons and grid/list of items
5. Use service layer to call API

### Data Fetching
```typescript
try {
  setLoading(true);
  const data = await jobService.getAll({ status: 'active' });
  setJobs(data.data);
} catch (err) {
  setError(err.message);
} finally {
  setLoading(false);
}
```

### Authentication
```typescript
const { user, isAuthenticated, isAdmin, login, logout } = useAuth();
// Token auto-added to all requests
// 401 redirects to /login
```

## Routes

### Public Routes
- `/` - Home
- `/tutorials` - Listing page
- `/services` - Listing page
- `/jobs` - Listing page
- `/tutorials/enroll` - Form
- `/services/book` - Form
- `/jobs/apply` - Form
- `/login` - Login
- `/signup` - Signup

### Admin Routes (under `/admin`)
- `/admin` - Dashboard
- `/admin/[tutorials|services|jobs]` - Management pages
- `/admin/[tutorials|services|jobs]/add` - Add form
- `/admin/[tutorials|services|jobs]/edit/:id` - Edit form
- `/admin/users` - User management
- `/admin/messages` - Messages
- `/admin/applications` - Applications
- `/admin/enrollments` - Enrollments

## API Integration

### Base URL
```
http://localhost:8000/api/v1
```
(Hardcoded - should use .env)

### Service Methods Pattern
```typescript
jobService.getAll(params)           // GET /jobs
jobService.getById(id)              // GET /jobs/:id
jobService.create(data)             // POST /admin/jobs
jobService.update(id, data)         // PUT /admin/jobs/:id
jobService.delete(id)               // DELETE /admin/jobs/:id
jobService.getStats()               // GET /admin/jobs/stats
```

### Response Format
```typescript
{
  success: boolean,
  message?: string,
  data: T,
  errors?: Record<string, string[]>
}
```

## State Management

### Authentication (Context API)
```typescript
const { 
  user,                    // User | null
  isAuthenticated,         // boolean
  isAdmin,                 // boolean
  login,                   // (email, password) => Promise
  register,                // (data) => Promise
  logout,                  // () => Promise
} = useAuth();
```

### Persistence
- Token: `localStorage['auth_token']`
- User: `localStorage['user']` (JSON)

## Styling System

### Colors
- Primary: `blue-600` (actions, links)
- Success: `green-600`
- Warning: `yellow-600`
- Danger: `red-600`

### Common Classes
- `.btn` - Blue button with effects
- `.btn-outline` - Outlined button
- `.flex-row` - Flex with space-between

### Responsive Breakpoints
- Mobile: default
- Tablet: `sm:`, `md:`
- Desktop: `lg:`, `xl:`
- 2XL: `2xl:`

## Development

### Start
```bash
npm install
npm run dev
# Runs on http://localhost:5173
# Backend must be at http://localhost:8000
```

### Build
```bash
npm run build
npm run preview
```

### Code Quality
```bash
npm run lint
```

## Common Tasks

### Add New Listing Page
1. Create page component in `/src/pages/[Name].tsx`
2. Copy pattern from Jobs.tsx
3. Create service in `/src/services/[name]Service.ts`
4. Add route to `/src/App.tsx`
5. Add navigation link to Nav.tsx

### Add New API Service
1. Create file in `/src/services/[name]Service.ts`
2. Follow pattern: import api, define methods, export object
3. Use proper TypeScript types from `/src/types/api.ts`
4. Handle both public and admin endpoints

### Add Admin Management Page
1. Create page in `/src/pages/admin/[Name]Management.tsx`
2. Add route to App.tsx under `/admin` path
3. Add menu item to AdminLayout.tsx
4. Implement CRUD operations using service

### Fix API URL
1. Create `.env.local`:
   ```
   VITE_API_BASE_URL=http://localhost:8000/api/v1
   ```
2. Update `/src/lib/api.ts`:
   ```typescript
   baseURL: import.meta.env.VITE_API_BASE_URL
   ```

## Common Issues & Solutions

### 401 Redirects to Login
- Request unauthorized
- Token might be invalid
- Check browser console for API errors
- Clear localStorage and login again

### Pages Not Loading Data
- Check network tab for API errors
- Verify backend is running on port 8000
- Check service parameters match API expectations
- See browser console for error details

### Styles Not Applying
- Restart dev server (Tailwind might cache)
- Check class names are correct
- Ensure Tailwind file is imported
- Check responsive breakpoint

### Type Errors
- Types defined in `/src/types/api.ts`
- Add new types there before using
- Match API response structure
- Use `Partial<T>` for optional fields

## Testing Common Flows

### User Authentication Flow
1. Go to `/signup` or `/login`
2. Enter credentials
3. Check localStorage for tokens
4. Nav bar shows user info
5. Admin users see Dashboard link

### Browse Listings
1. Navigate to `/jobs`, `/services`, or `/tutorials`
2. Try category filters
3. Try search
4. Check console for API calls
5. Should see data from backend

### Admin Tasks
1. Login with admin account
2. Click Dashboard link in nav
3. Navigate to management page
4. Add/edit/delete items
5. Check backend database updates

## Performance Tips

### Already Installed (Not Used)
- React Query - for better data fetching
- Zustand - for global state if needed

### Consider Implementing
- React Query for pagination, caching
- Zustand for global UI state
- Error boundaries for better error handling
- Code splitting for larger app

## Next Steps

1. Move API URL to .env
2. Implement protected routes
3. Add form validation
4. Implement React Query for data fetching
5. Add proper error boundaries
6. Create reusable form components
