# Frontend Architecture Overview

## Project Information

**Framework**: React 19.2.0 with TypeScript 5.9.3
**Build Tool**: Vite 7.2.2
**Styling**: Tailwind CSS 4.1.17
**Node Package Manager**: npm

---

## 1. React Setup and Structure

### Project Configuration

**Build Configuration (Vite)**
- Path Alias: `@` maps to `./src` directory for clean imports
- React plugin with React Refresh for fast development
- Tailwind CSS Vite integration for optimized styling
- Target: ES2022, ESNext modules

**TypeScript Configuration**
- Strict mode enabled for type safety
- JSX transformed as `react-jsx` (automatic)
- Unused locals/parameters detection enabled
- Module resolution: bundler mode
- No type checking for library dependencies (`skipLibCheck: true`)

**Package Dependencies**:
```json
{
  "@tailwindcss/vite": "^4.1.17",
  "@tanstack/react-query": "^5.90.8",
  "axios": "^1.13.2",
  "lucide-react": "^0.553.0",
  "react": "^19.2.0",
  "react-dom": "^19.2.0",
  "react-router-dom": "^7.9.5",
  "tailwindcss": "^4.1.17",
  "zustand": "^5.0.8"
}
```

### Directory Structure

```
frontend/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── Nav.tsx         # Navigation component with auth state
│   │   ├── Footer.tsx      # Footer component
│   │   ├── LoadingSpinner.tsx
│   │   └── ErrorMessage.tsx
│   ├── contexts/            # React Context API (auth context)
│   │   └── AuthContext.tsx
│   ├── layouts/             # Layout wrappers
│   │   ├── Root.tsx        # Main layout wrapper
│   │   └── AdminLayout.tsx # Admin dashboard layout
│   ├── pages/               # Page components
│   │   ├── Home.tsx
│   │   ├── About.tsx
│   │   ├── Tutorials.tsx
│   │   ├── Services.tsx
│   │   ├── Jobs.tsx
│   │   ├── ContactUs.tsx
│   │   ├── Login.tsx
│   │   ├── Signup.tsx
│   │   ├── TutorialEnrollment.tsx
│   │   ├── ServiceBooking.tsx
│   │   ├── JobApplication.tsx
│   │   └── admin/           # Admin pages
│   │       ├── Dashboard.tsx
│   │       ├── TutorialsManagement.tsx
│   │       ├── ServicesManagement.tsx
│   │       ├── JobsManagement.tsx
│   │       ├── UsersManagement.tsx
│   │       ├── MessagesManagement.tsx
│   │       ├── ApplicationsManagement.tsx
│   │       ├── EnrollmentsManagement.tsx
│   │       ├── AddEditTutorial.tsx
│   │       ├── AddEditService.tsx
│   │       ├── AddEditJob.tsx
│   │       ├── UserDetail.tsx
│   │       ├── EnrollmentDetail.tsx
│   │       ├── ApplicationDetail.tsx
│   │       └── Settings.tsx
│   ├── services/            # API service layer
│   │   ├── jobService.ts
│   │   ├── tutorialService.ts
│   │   ├── serviceService.ts
│   │   ├── enrollmentService.ts
│   │   ├── bookingService.ts
│   │   ├── applicationService.ts
│   │   ├── userService.ts
│   │   ├── messageService.ts
│   │   └── dashboardService.ts
│   ├── lib/                 # Utility libraries
│   │   └── api.ts          # Axios API instance with interceptors
│   ├── types/               # TypeScript type definitions
│   │   ├── api.ts          # API response and entity types
│   │   └── index.ts
│   ├── assets/              # Static assets
│   ├── App.tsx              # Root component with routing
│   ├── main.tsx             # Application entry point
│   └── index.css            # Global styles and Tailwind
├── public/                  # Static public files
├── vite.config.ts           # Vite configuration
├── tsconfig.json            # TypeScript base config
├── tsconfig.app.json        # App-specific TypeScript config
├── tsconfig.node.json       # Node build config
├── package.json
├── package-lock.json
├── index.html               # HTML entry point
└── eslint.config.js
```

---

## 2. Current API Integration Patterns

### API Client Configuration

**File**: `/src/lib/api.ts`

```typescript
// Base Configuration
const api = axios.create({
  baseURL: 'http://localhost:8000/api/v1',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});
```

**Environment**: Hardcoded to `http://localhost:8000/api/v1` (should be moved to .env)

### Request Interceptor
- Automatically adds Authorization header with Bearer token from localStorage
- Token key: `auth_token`

### Response Interceptor
- Handles 401 errors (Unauthorized)
- Clears authentication tokens on 401
- Redirects to `/login` on authentication failure
- Logs out user by removing `auth_token` and `user` from localStorage

### API Response Format

All API responses follow a consistent wrapper format:

```typescript
interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  errors?: Record<string, string[]>;
}

interface PaginatedResponse<T> {
  current_page: number;
  data: T[];
  first_page_url: string;
  from: number;
  last_page: number;
  last_page_url: string;
  next_page_url: string | null;
  path: string;
  per_page: number;
  prev_page_url: string | null;
  to: number;
  total: number;
}
```

### Service Layer Pattern

Each service follows a consistent pattern for API communication:

```typescript
// Example: jobService.ts
export const jobService = {
  // Public endpoints
  getAll: async (params?: {
    search?: string;
    type?: string;
    status?: string;
    sort_by?: string;
    sort_order?: string;
    per_page?: number;
    page?: number;
  }) => {
    const response = await api.get<ApiResponse<PaginatedResponse<Job>>>('/jobs', { params });
    return response.data.data;
  },

  getById: async (id: number) => {
    const response = await api.get<ApiResponse<Job>>(`/jobs/${id}`);
    return response.data.data;
  },

  // Admin endpoints
  getStats: async () => { /* ... */ },
  create: async (data: Partial<Job>) => { /* ... */ },
  update: async (id: number, data: Partial<Job>) => { /* ... */ },
  delete: async (id: number) => { /* ... */ },
};
```

### Available Services

1. **jobService** - Job listings and management
2. **tutorialService** - Tutorial/course listings and management
3. **serviceService** - Service offerings and management
4. **enrollmentService** - Tutorial enrollments
5. **bookingService** - Service bookings
6. **applicationService** - Job applications
7. **userService** - User management
8. **messageService** - Contact messages
9. **dashboardService** - Dashboard statistics

---

## 3. Jobs, Services, and Tutorials Pages Implementation

### Common Pattern Across All Three Pages

Each listing page (Jobs, Services, Tutorials) follows the same architecture:

**State Management**:
```typescript
const [items, setItems] = useState<Item[]>([]);
const [loading, setLoading] = useState(true);
const [error, setError] = useState('');
const [selectedCategory, setSelectedCategory] = useState('All');
const [searchQuery, setSearchQuery] = useState('');
const [likedItems, setLikedItems] = useState(new Set());
const [bookmarkedItems, setBookmarkedItems] = useState(new Set());
```

**Data Fetching Pattern**:
- Uses `useEffect` to fetch data when category or search changes
- Calls appropriate service with filter parameters
- Handles loading and error states
- Updates component state with results

### Jobs Page (`/src/pages/Jobs.tsx`)

**Categories**:
- All, Full-Time, Part-Time, Internship, Contract

**Features**:
- Search by job title, company, or location
- Filter by job type
- Bookmark functionality (local state)
- Display company logo (first letter avatar)
- Show salary, location, job type
- Display required skills as tags
- Show applicant count
- Date formatting (relative times)

**Layout**:
- Full-width card layout for job listings
- Left section: Company info with avatar
- Middle section: Job details (title, type, salary, skills)
- Interactions: Bookmark button, Apply button

**API Integration**:
```typescript
const response = await jobService.getAll({ 
  status: 'active',
  type: selectedCategory !== 'All' ? selectedCategory : undefined,
  search: searchQuery || undefined 
});
```

### Services Page (`/src/pages/Services.tsx`)

**Categories**:
- All, Tutoring, Consulting, Design, Development

**Features**:
- Search by service name or provider
- Filter by service category
- Like/Heart functionality (local state)
- Bookmark functionality (local state)
- Grid layout (1-4 columns responsive)
- Category badge on card
- Rating display with star icon
- Booking count
- Price display
- Status indicator (Available/Unavailable)

**Layout**:
- Card grid layout with image/header section
- Overlay with gradient on hover
- Action buttons (Like, Bookmark) with backdrop blur
- "Book Now" button appears on hover
- Service details in card body

**API Integration**:
```typescript
const response = await serviceService.getAll({
  status: 'active',
  category: selectedCategory !== 'All' ? selectedCategory : undefined,
  search: searchQuery || undefined
});
```

### Tutorials Page (`/src/pages/Tutorials.tsx`)

**Categories**:
- All, Programming, Design, Business, Music, Language

**Levels Filter**:
- All Levels, Beginner, Intermediate, Advanced

**Features**:
- Dual filtering (category + difficulty level)
- Search functionality
- Like/Heart functionality (local state)
- Bookmark functionality (local state)
- Grid layout (1-4 columns responsive)
- Level badge with color coding
- Rating with review count
- Number of lessons and duration
- Price with discount percentage
- Original price strike-through if discounted

**Level Badge Colors**:
- Beginner: Green
- Intermediate: Yellow
- Advanced: Red

**Layout**:
- Card grid layout similar to Services
- Level badge in top-right
- Like and Bookmark buttons in overlays
- "Enroll Now" button on hover
- Tutorial details in card body

**API Integration**:
```typescript
const response = await tutorialService.getAll({
  status: 'published',
  category: selectedCategory !== 'All' ? selectedCategory : undefined,
  level: selectedLevel !== 'All' ? selectedLevel : undefined,
  search: searchQuery || undefined
});
```

---

## 4. Category Display Components

### Category Filter Component Pattern

All three pages use the same category filter pattern:

```typescript
const categories = [
  { name: 'All', icon: null, label: 'All' },
  { name: 'category-key', icon: '💻', label: 'Category Label' },
  // ...
];

// Rendered as horizontal scrollable button bar
<div className="flex items-center space-x-3 overflow-x-auto pb-2">
  {categories.map((category) => (
    <button
      onClick={() => setSelectedCategory(category.name)}
      className={`flex items-center space-x-2 px-6 py-3 rounded-xl whitespace-nowrap ${
        selectedCategory === category.name
          ? 'bg-blue-600 text-white shadow-xl'
          : 'bg-white text-gray-700 border border-gray-200'
      }`}
    >
      {category.icon && <span>{category.icon}</span>}
      <span>{category.label || category.name}</span>
    </button>
  ))}
</div>
```

**Styling**:
- Active button: Blue background, white text, shadow and scale effect
- Inactive button: White background, gray text, border
- Horizontally scrollable for mobile
- Icon + label display pattern

---

## 5. State Management Approach

### Primary: React Context API

**Authentication Context** (`/src/contexts/AuthContext.tsx`)

```typescript
interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (user: User) => void;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isStudent: boolean;
}
```

**Features**:
- Loads user from localStorage on app startup
- Token stored in localStorage as `auth_token`
- User data stored in localStorage as `user` (JSON stringified)
- Provides login, register, logout, and updateUser functions
- Exposes computed properties: `isAuthenticated`, `isAdmin`, `isStudent`
- Used throughout app via `useAuth()` hook

**Usage**:
```typescript
const { user, isAuthenticated, isAdmin, logout } = useAuth();
```

### Secondary: Local Component State

Most pages use local `useState` for:
- Loading/error states
- Filtered lists
- Search queries
- UI interactions (like/bookmark toggles)
- Modal/menu visibility

### Installed but Not Currently Used

**Zustand** (5.0.8) - Lightweight state management library installed but not actively used
**TanStack React Query** (5.90.8) - Data fetching library installed but not actively used

### State Persistence

Currently only authentication state is persisted to localStorage:
- `auth_token` - JWT token for API authentication
- `user` - User object as JSON string

---

## 6. Environment Configuration

### Current Setup

**API Endpoint**: Hardcoded in `/src/lib/api.ts`
```typescript
const api = axios.create({
  baseURL: 'http://localhost:8000/api/v1',
  // ...
});
```

**Issues**:
- No `.env` files found
- API URL is hardcoded for local development
- No support for different environments (dev, staging, production)

### Recommended Configuration

Should implement environment variables:
```
VITE_API_BASE_URL=http://localhost:8000/api/v1
VITE_API_TIMEOUT=30000
```

Access via:
```typescript
import.meta.env.VITE_API_BASE_URL
```

---

## 7. Routing Structure

### Router Configuration

**File**: `/src/App.tsx`

Uses React Router v7.9.5 with `createBrowserRouter` and `createRoutesFromElements`

### Route Hierarchy

```
/
├── Layout: <Root />
│   ├── / (Home)
│   ├── /about (About)
│   ├── /tutorials (Tutorial listing)
│   ├── /tutorials/enroll (Tutorial enrollment form)
│   ├── /services (Services listing)
│   ├── /services/book (Service booking form)
│   ├── /jobs (Jobs listing)
│   ├── /jobs/apply (Job application form)
│   ├── /contact (Contact form)
│   ├── /login (Login page)
│   └── /signup (Signup page)
│
└── /admin
    └── Layout: <AdminLayout />
        ├── /admin (Dashboard)
        ├── /admin/tutorials (Tutorials management)
        ├── /admin/tutorials/add (Add tutorial)
        ├── /admin/tutorials/edit/:id (Edit tutorial)
        ├── /admin/services (Services management)
        ├── /admin/services/add (Add service)
        ├── /admin/services/edit/:id (Edit service)
        ├── /admin/jobs (Jobs management)
        ├── /admin/jobs/add (Add job)
        ├── /admin/jobs/edit/:id (Edit job)
        ├── /admin/users (Users management)
        ├── /admin/users/:id (User detail)
        ├── /admin/messages (Messages)
        ├── /admin/applications (Applications)
        ├── /admin/applications/:id (Application detail)
        ├── /admin/enrollments (Enrollments)
        ├── /admin/enrollments/:id (Enrollment detail)
        └── /admin/settings (Settings)
```

### Layout Components

**Root Layout** (`/src/layouts/Root.tsx`)
- Simple wrapper that renders child routes via `<Outlet />`

**Admin Layout** (`/src/layouts/AdminLayout.tsx`)
- Sidebar with navigation menu (collapsible)
- Top header with search and notifications
- Logo and user profile section
- Mobile-responsive design
- Active route highlighting

---

## 8. Data Handling and Flow

### Data Fetch Flow

1. **Page Mount**: Component renders, `useEffect` initializes
2. **Fetch Trigger**: Search or filter changes trigger `fetchData()`
3. **Service Call**: Component calls appropriate service function
4. **API Call**: Service uses axios to hit API endpoint
5. **Response Processing**: Data extracted from `response.data.data`
6. **State Update**: Local state updated with results
7. **Render**: Component re-renders with new data

### Example Flow (Tutorials Page)

```
User types search query
    ↓
setSearchQuery(value)
    ↓
useEffect dependency triggers
    ↓
fetchTutorials() called
    ↓
setLoading(true)
    ↓
tutorialService.getAll({ search, category, level, status })
    ↓
api.get('/tutorials', { params })
    ↓
Response received
    ↓
setTutorials(response.data.data)
setError('')
setLoading(false)
    ↓
Component re-renders with new data
```

### Error Handling

Current pattern:
```typescript
try {
  setLoading(true);
  const response = await jobService.getAll(params);
  setJobs(response.data);
  setError('');
} catch (err: any) {
  setError(err.response?.data?.message || 'Failed to load jobs');
} finally {
  setLoading(false);
}
```

### Loading States

- **Full-screen spinner**: During initial page data load
- **Embedded spinner**: For inline loading states
- **Error message**: Displays error with retry button

---

## 9. Authentication Flow

### Login Flow

1. User navigates to `/login`
2. Enters credentials
3. Calls `useAuth().login(email, password)`
4. Makes POST request to `/login` endpoint
5. Receives `{ user, token }` response
6. Stores token in `localStorage['auth_token']`
7. Stores user in `localStorage['user']`
8. Updates context state
9. Redirects to home page

### Protected Routes

Currently handled through:
- **Navigation component**: Hides links for non-authenticated users
- **Admin layout**: No explicit route protection (should add)
- **API interceptor**: 401 redirects to `/login`

**Missing**: Protected route component (should implement)

### Token Usage

Token automatically added to all requests via interceptor:
```typescript
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

---

## 10. Key Dependencies

### Production Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| react | ^19.2.0 | UI framework |
| react-dom | ^19.2.0 | DOM rendering |
| react-router-dom | ^7.9.5 | Routing and navigation |
| @tailwindcss/vite | ^4.1.17 | Tailwind CSS build plugin |
| tailwindcss | ^4.1.17 | Utility-first CSS framework |
| axios | ^1.13.2 | HTTP client |
| lucide-react | ^0.553.0 | Icon library |
| zustand | ^5.0.8 | State management (installed, not used) |
| @tanstack/react-query | ^5.90.8 | Data fetching (installed, not used) |

### Development Dependencies

- TypeScript 5.9.3
- Vite 7.2.2
- ESLint with React hooks support
- React Refresh for HMR

---

## 11. UI/UX Patterns

### Component Styling

**Approach**: Utility-first CSS with Tailwind
- No CSS-in-JS
- Class-based styling
- Responsive design with breakpoints
- Custom components layer for reusable styles

**Custom Components** (in `index.css`):
```css
.btn { /* Blue button with effects */ }
.btn-outline { /* Outlined button */ }
.flex-row { /* Flex row with space-between */ }
```

### Design System

**Colors**:
- Primary: Blue-600 for actions, links, active states
- Success: Green-600 for positive status
- Warning: Yellow-600 for intermediate/warning states
- Danger: Red-600 for advanced/error states
- Neutral: Gray scale for text and borders

**Spacing**: Consistent use of Tailwind spacing scale
**Shadows**: Shadow-lg for cards, shadow-xl for emphasis
**Animations**: 300ms transitions for smooth interactions
**Rounded corners**: xl (rounded-xl) for modern appearance

---

## 12. Components Overview

### Shared Components

**Nav Component** (`Nav.tsx`)
- Responsive navigation bar
- Desktop: Full menu with desktop layout
- Mobile: Hamburger menu with slide-out sidebar
- Displays user info when authenticated
- Admin link visible for admin users
- Logout button

**LoadingSpinner Component** (`LoadingSpinner.tsx`)
- Full-screen or inline variant
- Animated spinner icon
- Optional message text

**ErrorMessage Component** (`ErrorMessage.tsx`)
- Error icon and message display
- Optional retry button
- Full-screen or inline variant

**Footer Component** (`Footer.tsx`)
- Standard footer with company info

---

## 13. Type System

### Core Types

**User**:
```typescript
{
  id: number;
  name: string;
  email: string;
  phone: string | null;
  location: string | null;
  role: 'student' | 'instructor' | 'admin';
  status: 'active' | 'suspended' | 'pending';
  avatar: string | null;
  email_verified_at: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}
```

**Tutorial**:
```typescript
{
  id: number;
  title: string;
  slug: string;
  description: string;
  instructor: string;
  category: string;
  price: string;
  original_price: string | null;
  duration: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  total_lessons: number;
  image_url: string | null;
  rating: string;
  reviews_count: number;
  enrollments_count: number;
  curriculum: CurriculumSection[];
  requirements: string[];
  learning_outcomes: string[];
  features: string[] | null;
  status: 'draft' | 'published' | 'archived';
  created_by: number;
  // ... timestamps and relationships
}
```

**Service**:
```typescript
{
  id: number;
  title: string;
  slug: string;
  description: string;
  provider: string;
  category: string;
  price: string;
  original_price: string | null;
  duration: string;
  delivery_time: string | null;
  image_url: string | null;
  rating: string;
  bookings_count: number;
  features: string[];
  status: 'available' | 'unavailable' | 'draft';
  created_by: number;
  // ... timestamps and relationships
}
```

**Job**:
```typescript
{
  id: number;
  title: string;
  slug: string;
  company: string;
  location: string;
  type: 'full-time' | 'part-time' | 'contract' | 'internship';
  salary: string | null;
  description: string;
  requirements: string[];
  responsibilities: string[];
  benefits: string[];
  applications_count: number;
  status: 'active' | 'closed' | 'draft';
  posted_at: string | null;
  expires_at: string | null;
  created_by: number;
  // ... timestamps and relationships
}
```

All types defined in `/src/types/api.ts`

---

## 14. Build and Development

### Scripts

```json
{
  "dev": "vite",           // Start dev server
  "build": "tsc -b && vite build",  // Build for production
  "lint": "eslint .",      // Run linter
  "preview": "vite preview"  // Preview production build
}
```

### Development Workflow

1. Run `npm install` to install dependencies
2. Run `npm run dev` to start Vite dev server (typically on port 5173)
3. Backend must be running on `http://localhost:8000`
4. Hot module replacement (HMR) enabled for fast refresh

---

## 15. Potential Improvements

### Short Term
1. Move API base URL to environment variables
2. Add `.env` file support
3. Implement protected routes component
4. Add proper error boundaries
5. Implement proper loading states for forms

### Medium Term
1. Move from localStorage to proper session management
2. Implement React Query for data fetching (already installed)
3. Add Zustand store for global UI state
4. Create reusable form component library
5. Add input validation library (zod, valibot)
6. Implement proper logging system

### Long Term
1. Code splitting for better performance
2. Offline support (PWA)
3. Real-time updates with WebSockets
4. Advanced state management architecture
5. E2E testing suite
6. Performance monitoring

---

## Summary

The frontend is a well-structured React application with:
- **Clean separation of concerns**: Services, components, pages, layouts
- **Consistent patterns**: Same architecture across listing pages
- **Type safety**: Full TypeScript with strict mode
- **Modern tooling**: Vite for fast builds, Tailwind for styling
- **Authentication**: Context-based with localStorage persistence
- **Responsive design**: Mobile-first approach with Tailwind breakpoints

The main areas for improvement are environment configuration, proper error handling, and adopting installed-but-unused libraries like React Query for more robust data fetching.
