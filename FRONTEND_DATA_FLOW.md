# Frontend Data Flow Diagrams

## Application Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         React Application                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌──────────────────────┐         ┌──────────────────────┐      │
│  │   Router (App.tsx)   │         │  AuthContext.tsx     │      │
│  │                      │         │  (useAuth hook)      │      │
│  │ Public Routes        │         │                      │      │
│  │ Admin Routes         │         │ - user state         │      │
│  └──────────────────────┘         │ - login/logout       │      │
│           │                       │ - token management   │      │
│           │                       └──────────────────────┘      │
│           │                                 │                    │
│           │                                 │                    │
│      ┌────▼────────────────────────────────▼──────┐             │
│      │         Page Components                    │             │
│      │  (Jobs, Services, Tutorials, etc.)       │             │
│      │                                            │             │
│      │  State: items, loading, error, filters   │             │
│      │  useAuth() for user context              │             │
│      │  useEffect for data fetching             │             │
│      └────┬───────────────────────────────────┬──┘             │
│           │                                   │                  │
│      ┌────▼──────────────────────────────────▼──┐              │
│      │     Service Layer (serviceService.ts)    │              │
│      │     tutorialService, jobService, etc.   │              │
│      │                                          │              │
│      │  - getAll(params)                       │              │
│      │  - getById(id)                          │              │
│      │  - create/update/delete                 │              │
│      └────┬──────────────────────────────────┬─┘              │
│           │                                  │                  │
│      ┌────▼──────────────────────────────────▼──┐             │
│      │      API Client (lib/api.ts)             │             │
│      │      Axios with Interceptors            │             │
│      │                                          │             │
│      │  - Request: Add auth token              │             │
│      │  - Response: Handle 401 errors          │             │
│      │  - Base URL: localhost:8000/api/v1      │             │
│      └────┬──────────────────────────────────┬─┘             │
│           │                                  │                  │
│           │         Network Request/Response │                  │
│           ▼                                  ▼                  │
│      ┌─────────────────────────────────────────────────────┐  │
│      │        Backend API (Laravel)                         │  │
│      │        http://localhost:8000/api/v1                │  │
│      └─────────────────────────────────────────────────────┘  │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
```

## Data Fetching Flow (Example: Tutorials Page)

```
┌─────────────────────────────────────────────────────────────────┐
│                    User Interaction                              │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                            │ User types search or filters
                            │
                    ┌───────▼───────┐
                    │ useEffect Hook│
                    │ Dependency    │
                    │ Changed       │
                    └───────┬───────┘
                            │
                    ┌───────▼──────────┐
                    │ fetchTutorials() │
                    │ setLoading(true) │
                    │ setError('')     │
                    └───────┬──────────┘
                            │
                    ┌───────▼──────────────────────────────────────┐
                    │ tutorialService.getAll({                     │
                    │   status: 'published',                       │
                    │   category: selectedCategory,               │
                    │   level: selectedLevel,                     │
                    │   search: searchQuery                       │
                    │ })                                           │
                    └───────┬──────────────────────────────────────┘
                            │
                    ┌───────▼──────────────────────────┐
                    │ api.get('/tutorials', {params})  │
                    │                                  │
                    │ Axios adds:                      │
                    │ Authorization: Bearer {token}    │
                    └───────┬──────────────────────────┘
                            │
                            │ HTTP GET Request to Backend
                            │
                    ┌───────▼──────────────────────────┐
                    │ Backend processes request        │
                    │ - Validate filters              │
                    │ - Query database                │
                    │ - Return paginated results      │
                    └───────┬──────────────────────────┘
                            │
                            │ HTTP Response
                            │
                    ┌───────▼──────────────────────────────────┐
                    │ Response: {                               │
                    │   success: true,                         │
                    │   data: {                                │
                    │     current_page: 1,                     │
                    │     data: [...tutorials],                │
                    │     total: 156,                          │
                    │     ...                                  │
                    │   }                                       │
                    │ }                                         │
                    └───────┬──────────────────────────────────┘
                            │
                    ┌───────▼──────────────────────────┐
                    │ Extract response.data.data       │
                    │ setTutorials(data)               │
                    │ setError('')                     │
                    │ setLoading(false)                │
                    └───────┬──────────────────────────┘
                            │
                    ┌───────▼──────────────────────────┐
                    │ Component Re-renders with        │
                    │ New Data                         │
                    │                                  │
                    │ Displays Tutorial Cards in Grid  │
                    └───────────────────────────────────┘
```

## Authentication Flow

```
┌────────────────────────────────────────────────────────────┐
│                    User Login Flow                          │
└────────────────────┬─────────────────────────────────────┬─┘
                     │                                     │
          ┌──────────▼──────────┐              ┌──────────▼────────┐
          │  User navigates     │              │  User navigates   │
          │  to /login          │              │  to /signup       │
          └──────────┬──────────┘              └──────────┬────────┘
                     │                                     │
          ┌──────────▼──────────────────────────────────────▼─┐
          │  User enters credentials                          │
          │  - email                                         │
          │  - password                                      │
          │  (for signup: name, phone, location, role)      │
          └──────────┬──────────────────────────────────────┘
                     │
          ┌──────────▼────────────────────────┐
          │ Calls useAuth().login(email, pwd) │
          │ OR useAuth().register(data)       │
          └──────────┬────────────────────────┘
                     │
          ┌──────────▼────────────────────────────────┐
          │ POST /login or /register                  │
          │ Sends credentials to backend              │
          │ (Backend validates and generates token)   │
          └──────────┬────────────────────────────────┘
                     │
          ┌──────────▼────────────────────────┐
          │ Response: {                        │
          │   data: {                          │
          │     user: { id, name, role... },  │
          │     token: "eyJhbGc..."           │
          │   }                                │
          │ }                                  │
          └──────────┬────────────────────────┘
                     │
          ┌──────────▼────────────────────────┐
          │ Store token in localStorage        │
          │ localStorage['auth_token']         │
          │ localStorage['user']               │
          │ updateAuthContext()                │
          └──────────┬────────────────────────┘
                     │
          ┌──────────▼────────────────────────┐
          │ Redirect to home or dashboard      │
          │ Nav bar shows user info            │
          │ Admin sees Dashboard link          │
          └────────────────────────────────────┘

              TOKEN PERSISTENCE

              ┌────────────────────────────┐
              │ Future API Requests         │
              ├────────────────────────────┤
              │ Request Interceptor:        │
              │ 1. Get token from storage   │
              │ 2. Add to headers:          │
              │    Authorization:           │
              │    Bearer {token}           │
              │ 3. Send request             │
              └────────────────────────────┘
                        │
              ┌─────────▼──────────┐
              │ 401 Response?      │
              └─────────┬──────────┘
                        │
           Yes ┌────────▼────────┐ No
               │                  │
        ┌──────▼──────┐    ┌──────▼─────┐
        │ Response    │    │ Success    │
        │ Interceptor │    │ Return data│
        │ 1. Clear    │    └────────────┘
        │    token    │
        │ 2. Clear    │
        │    user     │
        │ 3. Redirect │
        │    /login   │
        └─────────────┘
```

## Jobs, Services, Tutorials Listing Pages Flow

```
All Three Pages Follow Same Pattern:

┌────────────────────────────────────────────────┐
│        [Jobs | Services | Tutorials] Page      │
└────────────────────┬─────────────────────────┬─┘
                     │                         │
          ┌──────────▼──────────┐   ┌─────────▼────────┐
          │ State Setup          │   │ Define Categories│
          │                      │   │ and Levels       │
          │ items = []           │   │                  │
          │ loading = true       │   │ Categories array │
          │ error = ''           │   │ Levels array     │
          │ category = 'All'     │   │ (Tutorials only) │
          │ search = ''          │   │                  │
          │ liked = Set()        │   │                  │
          │ bookmarked = Set()   │   │                  │
          └──────────┬───────────┘   └─────────────────┘
                     │
                     │ useEffect on:
                     │ - selectedCategory
                     │ - selectedLevel (Tutorials)
                     │ - searchQuery
                     │
          ┌──────────▼────────────────────────────┐
          │ fetchItems()                           │
          │                                        │
          │ Build params object:                  │
          │ - status: 'active'/'published'        │
          │ - category (if not 'All')             │
          │ - level (Tutorials only)              │
          │ - search (if entered)                 │
          └──────────┬─────────────────────────┬──┘
                     │                         │
          ┌──────────▼──┐           ┌─────────▼──────────┐
          │ Call Service │           │ UI Renders While  │
          │             │           │ Loading:          │
          │ jobService  │           │ - Spinner         │
          │ .getAll()   │           │ - "Loading..."    │
          │             │           │                   │
          │ OR          │           │ Error During Load:│
          │             │           │ - Error message   │
          │ services    │           │ - Retry button    │
          │ Service     │           └───────────────────┘
          │ .getAll()   │
          │             │
          │ OR          │
          │             │
          │ tutorial    │
          │ Service     │
          │ .getAll()   │
          └──────────┬──┘
                     │
          ┌──────────▼────────────────────┐
          │ setItems(response.data.data)   │
          │ setLoading(false)              │
          │ setError('')                   │
          └──────────┬────────────────────┘
                     │
          ┌──────────▼──────────────────────┐
          │ Render:                          │
          │ 1. Category buttons (scrollable) │
          │ 2. Search input                 │
          │ 3. Level filter (Tutorials)     │
          │ 4. Cards Grid/List:             │
          │    - Each item card             │
          │    - Like/Bookmark buttons      │
          │    - Price, rating, etc.        │
          │    - Action button (Apply/etc.) │
          │ 5. Footer                       │
          └──────────────────────────────────┘

Jobs List Layout:
┌─────────────────────────────────────────┐
│ Company Info │ Job Details              │
│ Avatar       │ Title                    │
│ Company Name │ Type, Salary, Status    │
│ Location     │ Skills tags             │
│ Posted date  │ Applicant count, button │
└─────────────────────────────────────────┘

Services/Tutorials Grid Layout:
┌────────────────────┐
│   Image/Header     │
│   Like/Bookmark    │
│   Badge (Category) │
│   Hover: "Book Now"│
├────────────────────┤
│ Title              │
│ Provider/Instructor│
│ Rating, Duration   │
│ Description        │
│ Price, Discount    │
└────────────────────┘
```

## State Management Hierarchy

```
App (React Router)
│
├─ AuthProvider (AuthContext)
│  ├─ user: User | null
│  ├─ loading: boolean
│  ├─ login: Function
│  ├─ register: Function
│  ├─ logout: Function
│  └─ updateUser: Function
│
├─ RouterProvider
   │
   ├─ Root Layout
   │  │
   │  ├─ Home Page
   │  ├─ Tutorials Page (Local State)
   │  │  ├─ tutorials: Tutorial[]
   │  │  ├─ loading: boolean
   │  │  ├─ error: string
   │  │  ├─ selectedCategory: string
   │  │  ├─ selectedLevel: string
   │  │  ├─ searchQuery: string
   │  │  └─ (like/bookmark UI state)
   │  │
   │  ├─ Services Page (Local State)
   │  │  ├─ services: Service[]
   │  │  ├─ loading: boolean
   │  │  ├─ error: string
   │  │  ├─ selectedCategory: string
   │  │  ├─ searchQuery: string
   │  │  └─ (like/bookmark UI state)
   │  │
   │  ├─ Jobs Page (Local State)
   │  │  ├─ jobs: Job[]
   │  │  ├─ loading: boolean
   │  │  ├─ error: string
   │  │  ├─ selectedCategory: string
   │  │  ├─ searchQuery: string
   │  │  └─ (bookmark UI state)
   │  │
   │  ├─ Login/Signup Pages
   │  │  └─ Form state (email, password, etc.)
   │  │
   │  ├─ Form Pages (Enrollment, Booking, Apply)
   │  │  └─ Form state and submission
   │  │
   │  └─ Contact Page
   │     └─ Contact form state
   │
   └─ AdminLayout
      │
      ├─ Dashboard (displays stats)
      │
      ├─ Management Pages (Local State)
      │  ├─ items: Item[]
      │  ├─ searchQuery: string
      │  ├─ filters
      │  └─ (CRUD operations)
      │
      ├─ Add/Edit Pages
      │  └─ Form state
      │
      ├─ Detail Pages
      │  ├─ selectedItem: Item
      │  └─ (View & edit)
      │
      ├─ Messages Page
      │  ├─ messages: Message[]
      │  └─ (reply/mark as read)
      │
      └─ Settings Page
         └─ Settings form
```

## API Endpoint Mapping

```
PUBLIC ENDPOINTS (No Auth Required)
├─ GET  /tutorials          → List tutorials (with filters)
├─ GET  /tutorials/{id}     → Get tutorial details
├─ GET  /services           → List services (with filters)
├─ GET  /services/{id}      → Get service details
├─ GET  /jobs               → List jobs (with filters)
├─ GET  /jobs/{id}          → Get job details
├─ POST /login              → User login
├─ POST /register           → User registration
├─ GET  /me                 → Current user (requires auth)
├─ POST /enrollments        → Create enrollment
├─ POST /bookings           → Create booking
├─ POST /applications       → Create job application
├─ GET  /messages           → List messages (for contact)
└─ POST /messages           → Create contact message

ADMIN ENDPOINTS (Requires Auth + Admin Role)
├─ GET    /admin/tutorials       → List all tutorials
├─ POST   /admin/tutorials       → Create tutorial
├─ PUT    /admin/tutorials/{id}  → Update tutorial
├─ DELETE /admin/tutorials/{id}  → Delete tutorial
├─ GET    /admin/tutorials/stats → Tutorial statistics
│
├─ GET    /admin/services        → List all services
├─ POST   /admin/services        → Create service
├─ PUT    /admin/services/{id}   → Update service
├─ DELETE /admin/services/{id}   → Delete service
├─ GET    /admin/services/stats  → Service statistics
│
├─ GET    /admin/jobs            → List all jobs
├─ POST   /admin/jobs            → Create job
├─ PUT    /admin/jobs/{id}       → Update job
├─ DELETE /admin/jobs/{id}       → Delete job
├─ GET    /admin/jobs/stats      → Job statistics
│
├─ GET    /admin/users           → List all users
├─ GET    /admin/users/{id}      → User details
├─ PUT    /admin/users/{id}      → Update user
├─ DELETE /admin/users/{id}      → Delete user
│
├─ GET    /admin/enrollments     → List enrollments
├─ GET    /admin/enrollments/{id}→ Enrollment details
├─ GET    /admin/enrollments/stats → Enrollment stats
│
├─ GET    /admin/applications    → List applications
├─ GET    /admin/applications/{id}→ Application details
│
├─ GET    /admin/messages        → List messages
├─ POST   /admin/messages/{id}/reply → Reply to message
│
└─ GET    /admin/dashboard       → Dashboard statistics
```

## Error Handling Flow

```
API Request
    │
    ├─ Network Error
    │  └─ Try-Catch: console.error, show "Failed to load data"
    │
    ├─ 401 Unauthorized
    │  └─ Response Interceptor:
    │     └─ Clear localStorage
    │     └─ Redirect to /login
    │
    ├─ 4xx Client Error
    │  └─ Show error.response.data.message to user
    │  └─ User can retry
    │
    ├─ 5xx Server Error
    │  └─ Show generic "Something went wrong"
    │  └─ User can retry
    │
    └─ Success
       └─ Update component state with data
```

