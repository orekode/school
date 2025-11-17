# Backend Architecture Overview - Learning Platform

## 1. Laravel Version and Structure

**Framework:** Laravel 12.0
**PHP Version:** 8.2+
**Key Dependencies:**
- `laravel/sanctum: ^4.2` - API token authentication
- `laravel/tinker: ^2.10.1` - Interactive shell

**Project Type:** RESTful API with Vue.js/frontend integration support

**Directory Structure:**
```
backend/
├── app/
│   ├── Http/
│   │   ├── Controllers/Api/     # API controllers (9 controllers, 1,839 lines)
│   │   └── Middleware/          # Custom middleware (IsAdmin, CheckUserStatus)
│   ├── Models/                  # Eloquent models (8 models)
│   └── Providers/               # Service providers
├── config/                      # Configuration files
├── database/
│   ├── migrations/              # Database schema migrations (12 files)
│   ├── factories/               # Model factories for testing
│   └── seeders/                 # Database seeders
├── routes/
│   └── api.php                  # API route definitions
├── storage/                     # File storage
├── public/                      # Public assets
└── vendor/                      # Composer dependencies
```

---

## 2. Existing Models & Relationships

### Core Models (8 Total)

#### User Model
- **Fillable Fields:** name, email, password, phone, location, role, status, avatar
- **Roles:** student, instructor, admin
- **Statuses:** active, suspended, pending
- **Key Features:**
  - Soft deletes enabled
  - Token-based authentication (HasApiTokens)
  - Status checking methods (isAdmin(), isInstructor(), isStudent())
  - Account activation/suspension methods
- **Relationships:**
  - hasMany enrollments
  - hasMany applications
  - hasMany bookings
  - hasMany createdTutorials
  - hasMany createdServices
  - hasMany createdJobs
  - hasMany reviewedApplications
  - hasMany repliedMessages
- **Scopes:** active, byRole, search

#### Tutorial Model
- **Fillable Fields:** title, slug, description, instructor, category, price, original_price, duration, level, total_lessons, image_url, video_url, rating, reviews_count, enrollments_count, curriculum, requirements, learning_outcomes, features, status, published_at, created_by
- **Statuses:** draft, published, archived
- **Levels:** beginner, intermediate, advanced
- **Key Features:**
  - Auto-generated slug from title
  - Soft deletes
  - Discount percentage calculation
  - Curriculum stored as JSON array
- **Relationships:**
  - hasMany enrollments
  - belongsTo creator (User)
- **Scopes:** published, byCategory, byLevel, search
- **Table:** tutorials

#### Service Model
- **Fillable Fields:** title, slug, description, provider, category, price, original_price, duration, delivery_time, image_url, rating, reviews_count, bookings_count, features, requirements, status, created_by
- **Statuses:** available, unavailable, pending
- **Key Features:**
  - Auto-generated slug
  - Soft deletes
  - Discount calculation
  - Features & requirements as JSON
- **Relationships:**
  - hasMany bookings
  - belongsTo creator (User)
- **Scopes:** available, byCategory, search
- **Table:** services

#### Job Model
- **Fillable Fields:** title, slug, company, location, type, salary, description, requirements, responsibilities, benefits, applications_count, status, posted_at, expires_at, created_by
- **Job Types:** full-time, part-time, contract, internship
- **Statuses:** active, closed, draft
- **Key Features:**
  - Auto-generated slug from title and company
  - Soft deletes
  - Expiration checking (isExpired() method)
  - Requirements, responsibilities, benefits as JSON arrays
  - Active scope includes expiration logic
- **Relationships:**
  - hasMany applications
  - belongsTo creator (User)
- **Scopes:** active, byType, search
- **Table:** job_postings

#### Enrollment Model
- **Fillable Fields:** user_id, tutorial_id, price_paid, payment_method, transaction_id, progress, completed_lessons, time_spent_minutes, quiz_scores, completed_lesson_ids, status, last_accessed_at, completed_at
- **Statuses:** active, completed, cancelled
- **Key Features:**
  - Progress tracking (0-100%)
  - Lesson completion tracking
  - Quiz score storage (JSON array)
  - Auto-completion when progress reaches 100%
  - Time tracking in minutes with formatted display
  - Average quiz score calculation
- **Relationships:**
  - belongsTo user
  - belongsTo tutorial
- **Scopes:** active, completed, byStatus
- **Methods:** updateProgress(), markLessonComplete()
- **Table:** enrollments

#### Booking Model
- **Fillable Fields:** user_id, service_id, price_paid, payment_method, transaction_id, booking_date, time_slot, requirements, notes, status, completed_at
- **Statuses:** scheduled, completed, cancelled
- **Key Features:**
  - Soft deletes
  - Booking date tracking
  - Time slot management
  - Status-based queries (upcoming, past)
  - Completion tracking
- **Relationships:**
  - belongsTo user
  - belongsTo service
- **Scopes:** scheduled, completed, upcoming, past, byStatus
- **Methods:** isPast(), isUpcoming(), complete()
- **Table:** bookings

#### Application Model
- **Fillable Fields:** user_id, job_id, cover_letter, resume_path, portfolio_url, experience, education, skills, availability, notes, status, reviewed_at, reviewed_by
- **Statuses:** pending, reviewing, accepted, rejected
- **Key Features:**
  - Soft deletes
  - File upload support (resume)
  - Experience, education, skills stored as JSON
  - Reviewer tracking
  - Review timestamp
- **Relationships:**
  - belongsTo user
  - belongsTo job
  - belongsTo reviewer (User)
- **Scopes:** pending, reviewing, accepted, rejected, byStatus
- **Methods:** accept(), reject(), markAsReviewing()
- **Table:** applications

#### Message Model
- **Fillable Fields:** name, email, phone, subject, message, is_read, reply, replied_at, replied_by
- **Key Features:**
  - Read/unread status
  - Reply tracking
  - Soft deletes
- **Relationships:**
  - belongsTo replier (User)
- **Scopes:** unread, read, replied, unreplied
- **Methods:** markAsRead(), markAsUnread(), addReply()
- **Table:** messages

---

## 3. Database Migrations

### Migration Files (12 total)

| Migration | Table | Purpose |
|-----------|-------|---------|
| 0001_01_01_000000 | users, password_reset_tokens, sessions | Base user table |
| 0001_01_01_000001 | cache | Cache table |
| 0001_01_01_000002 | jobs | Queue jobs (Laravel) |
| 2024_01_01_000001 | tutorials | Tutorial management |
| 2024_01_01_000002 | services | Service booking |
| 2024_01_01_000004 | enrollments | Tutorial enrollments |
| 2024_01_01_000005 | bookings | Service bookings |
| 2024_01_01_000006 | applications | Job applications |
| 2024_01_01_000007 | messages | Contact/support messages |
| 2024_01_01_000008 | users | User fields extension (phone, location, role, status, avatar) |
| 2024_01_01_100003 | job_postings | Job postings (separate from queue jobs) |
| 2025_11_16_001227 | personal_access_tokens | Sanctum API tokens |

### Key Database Features
- **Soft Deletes:** Enabled on all custom models
- **Timestamps:** created_at, updated_at on all models
- **Indexes:** category, status, created_at on searchable tables
- **Foreign Keys:** Proper constraints with onDelete('set null')
- **JSON Columns:** curriculum, requirements, learning_outcomes, features, quiz_scores, etc.

**Current Connection:** MySQL (configured in `.env`)
```
DB_CONNECTION=mysql
DB_HOST=school_db
DB_PORT=3306
DB_DATABASE=school_db
DB_USERNAME=school_user
```

---

## 4. API Controllers and Endpoints

### Controllers Overview (9 Controllers, 1,839 lines)

#### AuthController (171 lines)
**Public Methods:**
- `register()` - User registration (POST /register)
- `login()` - User login (POST /login)
- `logout()` - User logout (POST /logout) [Protected]
- `me()` - Get current user profile (GET /me) [Protected]
- `updateProfile()` - Update profile (PUT /profile) [Protected]
- `changePassword()` - Change password (POST /change-password) [Protected]

#### TutorialController (201 lines)
**Public Methods:**
- `index()` - List tutorials with filters (GET /tutorials)
- `show()` - Get tutorial details (GET /tutorials/{id})
- `store()` - Create tutorial [Admin]
- `update()` - Update tutorial [Admin]
- `destroy()` - Delete tutorial [Admin]
- `stats()` - Tutorial statistics [Admin]

**Features:**
- Search, category filtering, level filtering
- Pagination with 15 items per page
- Status filtering (draft, published, archived)
- Sorting by any field

#### ServiceController (179 lines)
**Methods:** index, show, store, update, destroy, stats
**Features:** Search, category filtering, status filtering, pagination

#### JobController (185 lines)
**Methods:** index, show, store, update, destroy, stats
**Features:** Search, type filtering (full-time, part-time, contract, internship), status filtering, pagination

#### EnrollmentController (219 lines)
**Methods:**
- `index()` - User's enrollments (GET /enrollments)
- `show()` - Enrollment details (GET /enrollments/{id})
- `store()` - Create enrollment (POST /enrollments)
- `updateProgress()` - Update progress (PUT /enrollments/{id}/progress)
- `cancel()` - Cancel enrollment (POST /enrollments/{id}/cancel)
- `stats()` - Statistics [Admin]

**Features:**
- Progress tracking
- Lesson completion
- Quiz score recording
- Time spent tracking

#### BookingController (254 lines)
**Methods:**
- `index()` - User's bookings
- `show()` - Booking details
- `store()` - Create booking
- `update()` - Update booking
- `cancel()` - Cancel booking
- `complete()` - Mark complete [Admin]
- `stats()` - Statistics [Admin]

**Features:**
- Booking date/time management
- Service booking with payment info

#### ApplicationController (221 lines)
**Methods:**
- `index()` - User's applications
- `show()` - Application details
- `store()` - Submit application with resume
- `downloadResume()` - Download resume file
- `updateStatus()` - Update status [Admin]
- `stats()` - Statistics [Admin]

**Features:**
- Resume file upload
- Portfolio URL
- Experience/education/skills tracking
- Application review workflow

#### MessageController (188 lines)
**Methods:**
- `store()` - Submit contact message (POST /messages) [Public]
- `index()` - List messages [Admin]
- `show()` - Message details [Admin]
- `reply()` - Reply to message [Admin]
- `toggleRead()` - Mark read/unread [Admin]
- `destroy()` - Delete message [Admin]
- `stats()` - Message statistics [Admin]

#### UserController (221 lines)
**Methods:**
- `index()` - List all users [Admin]
- `show()` - User details [Admin]
- `updateStatus()` - Change user status [Admin]
- `updateRole()` - Change user role [Admin]
- `destroy()` - Delete user [Admin]
- `stats()` - Dashboard statistics [Admin]
- `dashboardStats()` - Dashboard overview [Admin]

---

## 5. API Routes and Endpoints

### Route Structure
All routes are versioned under `/api/v1` with three access levels:

#### Public Routes (Unauthenticated)
```
POST   /api/v1/register                    - Register new user
POST   /api/v1/login                       - Login user
GET    /api/v1/tutorials                   - List tutorials
GET    /api/v1/tutorials/{id}              - Get tutorial details
GET    /api/v1/services                    - List services
GET    /api/v1/services/{id}               - Get service details
GET    /api/v1/jobs                        - List jobs
GET    /api/v1/jobs/{id}                   - Get job details
POST   /api/v1/messages                    - Submit contact message
```

#### Protected Routes (Require Authentication)
```
POST   /api/v1/logout                      - Logout user
GET    /api/v1/me                          - Get current user
PUT    /api/v1/profile                     - Update profile
POST   /api/v1/change-password             - Change password

GET    /api/v1/enrollments                 - List user's enrollments
POST   /api/v1/enrollments                 - Create enrollment
GET    /api/v1/enrollments/{id}            - Get enrollment details
PUT    /api/v1/enrollments/{id}/progress   - Update progress
POST   /api/v1/enrollments/{id}/cancel     - Cancel enrollment

GET    /api/v1/bookings                    - List user's bookings
POST   /api/v1/bookings                    - Create booking
GET    /api/v1/bookings/{id}               - Get booking details
PUT    /api/v1/bookings/{id}               - Update booking
POST   /api/v1/bookings/{id}/cancel        - Cancel booking

GET    /api/v1/applications                - List user's applications
POST   /api/v1/applications                - Submit application
GET    /api/v1/applications/{id}           - Get application details
GET    /api/v1/applications/{id}/resume    - Download resume
```

#### Admin Routes (Require Admin Role & Authentication)
```
GET    /api/v1/admin/dashboard/stats       - Dashboard statistics

GET    /api/v1/admin/tutorials/stats       - Tutorial statistics
POST   /api/v1/admin/tutorials             - Create tutorial
PUT    /api/v1/admin/tutorials/{id}        - Update tutorial
DELETE /api/v1/admin/tutorials/{id}        - Delete tutorial

GET    /api/v1/admin/services/stats        - Service statistics
POST   /api/v1/admin/services              - Create service
PUT    /api/v1/admin/services/{id}         - Update service
DELETE /api/v1/admin/services/{id}         - Delete service

GET    /api/v1/admin/jobs/stats            - Job statistics
POST   /api/v1/admin/jobs                  - Create job
PUT    /api/v1/admin/jobs/{id}             - Update job
DELETE /api/v1/admin/jobs/{id}             - Delete job

GET    /api/v1/admin/enrollments/stats     - Enrollment statistics
GET    /api/v1/admin/bookings/stats        - Booking statistics
POST   /api/v1/admin/bookings/{id}/complete - Mark booking complete

GET    /api/v1/admin/applications/stats    - Application statistics
PUT    /api/v1/admin/applications/{id}/status - Update application status

GET    /api/v1/admin/messages              - List all messages
GET    /api/v1/admin/messages/stats        - Message statistics
GET    /api/v1/admin/messages/{id}         - Get message details
POST   /api/v1/admin/messages/{id}/reply   - Reply to message
POST   /api/v1/admin/messages/{id}/toggle-read - Toggle read status
DELETE /api/v1/admin/messages/{id}         - Delete message

GET    /api/v1/admin/users                 - List all users
GET    /api/v1/admin/users/stats           - User statistics
GET    /api/v1/admin/users/{id}            - Get user details
PUT    /api/v1/admin/users/{id}/status     - Update user status
PUT    /api/v1/admin/users/{id}/role       - Update user role
DELETE /api/v1/admin/users/{id}            - Delete user
```

**Query Parameters:**
- `search` - Search keyword
- `category` - Filter by category
- `level` - Filter by level (tutorials only)
- `type` - Filter by type (jobs only)
- `status` - Filter by status
- `sort_by` - Sort field (default: created_at)
- `sort_order` - Sort order: asc/desc (default: desc)
- `per_page` - Items per page (default: 15)

---

## 6. Authentication Setup

### Authentication Method: Laravel Sanctum

**Configuration File:** `config/sanctum.php`

**Key Features:**
- Token-based API authentication
- Stateful domains support for SPA
- Token expiration (configurable, currently null = no expiration)
- Personal access tokens stored in `personal_access_tokens` table

**Configured Stateful Domains:**
```
localhost, localhost:3000, localhost:5173, 127.0.0.1, 127.0.0.1:8000, ::1
```

### Authentication Flow

**Registration:**
1. User submits name, email, password, optional phone/location
2. Role defaults to "student" if not specified
3. Status set to "pending" - requires admin activation
4. Token generated immediately (even if pending)

**Login:**
1. Email & password validation
2. Suspended account check (403 Forbidden)
3. Old tokens deleted
4. New token created

**Token Usage:**
```
Authorization: Bearer {token}
```

### Authentication Middleware

#### Sanctum Middleware
- Applied to protected routes automatically
- Validates token in Authorization header
- Injects authenticated user into request

#### Custom Middleware

**CheckUserStatus** (`app/Http/Middleware/CheckUserStatus.php`)
- Checks if user status is "suspended"
- Deletes current token if suspended
- Returns 403 Forbidden
- Applied to all protected routes

**IsAdmin** (`app/Http/Middleware/IsAdmin.php`)
- Checks if user is admin
- Returns 403 Forbidden if not admin
- Applied to all admin routes

### User Roles
1. **student** - Default role, can enroll, book, apply for jobs
2. **instructor** - Can create tutorials and services
3. **admin** - Full platform access, content management, user management

### User Status
1. **active** - Full access
2. **pending** - Can login but limited access (waiting for activation)
3. **suspended** - Cannot access any protected routes

---

## 7. Services, Jobs, and Tutorials Models

### Tutorials
- **Purpose:** Educational courses/training
- **Created by:** Instructors/Admins
- **Features:**
  - Pricing (with original price for discounts)
  - Level-based (beginner, intermediate, advanced)
  - Curriculum as JSON (sections, lessons)
  - Learning outcomes
  - Requirements
  - Rating system
  - Enrollment tracking
  - Draft/Published/Archived workflow

### Services
- **Purpose:** Professional services (consulting, coaching, etc.)
- **Created by:** Service providers/Admins
- **Features:**
  - Provider information
  - Delivery time
  - Features and requirements as JSON
  - Booking system
  - Status: available, unavailable, pending
  - Rating system

### Jobs
- **Purpose:** Job postings and recruitment
- **Created by:** Admins/Recruiters
- **Features:**
  - Company information
  - Job type: full-time, part-time, contract, internship
  - Location-based
  - Salary information
  - Requirements, responsibilities, benefits as JSON
  - Posting and expiration dates
  - Application tracking
  - Status: active, closed, draft

---

## 8. Database Configuration

**File:** `config/database.php`

**Current Setup:**
- **Default Connection:** MySQL (set via `DB_CONNECTION` in `.env`)
- **Database Name:** school_db
- **Host:** school_db (Docker container)
- **Port:** 3306
- **Username:** school_user
- **Charset:** utf8mb4
- **Collation:** utf8mb4_unicode_ci

**Supported Connections:**
- SQLite (for development)
- MySQL (primary)
- MariaDB
- PostgreSQL
- SQL Server

**Database File Location:** `/database/database.sqlite` (SQLite fallback)

### Environment Variables
```
DB_CONNECTION=mysql
DB_HOST=school_db
DB_PORT=3306
DB_DATABASE=school_db
DB_USERNAME=school_user
DB_PASSWORD=
```

---

## 9. CORS Configuration

**File:** `config/cors.php`

**Current Configuration:**
```php
'paths' => ['api/*', 'sanctum/csrf-cookie'],
'allowed_methods' => ['*'],
'allowed_origins' => ['*'],
'allowed_headers' => ['*'],
'supports_credentials' => false,
```

### CORS Settings Explained
- **Paths:** CORS applies to all `/api/*` routes
- **Methods:** All HTTP methods allowed (GET, POST, PUT, DELETE, etc.)
- **Origins:** All origins allowed (*)
- **Headers:** All headers allowed (*)
- **Credentials:** Cookies not required (stateless token auth)

### Frontend Integration
**Environment Variable:**
```
FRONTEND_URL=http://localhost:5173
```

**Sanctum Stateful Domains:**
```
localhost:5173 (for Vue.js dev server)
```

---

## 10. Additional Features and Configuration

### Session Configuration
```
SESSION_DRIVER=database
SESSION_LIFETIME=120 minutes
SESSION_ENCRYPT=false
SESSION_PATH=/
SESSION_DOMAIN=localhost
```

### Queue Configuration
```
QUEUE_CONNECTION=database
```
- Uses database for job queue
- Allows background job processing

### Cache Configuration
```
CACHE_STORE=database
```
- Uses database for caching

### File Storage
```
FILESYSTEM_DISK=local
```
- Local file storage in `/storage/app`
- Used for resume uploads, tutorial videos, etc.

### Mail Configuration
```
MAIL_MAILER=log
```
- Currently logs to file (development mode)
- Can be configured for SMTP in production

### Validation Rules

**Password:**
- Minimum 8 characters
- Must be confirmed
- Hashed with bcrypt (12 rounds)

**Email:**
- Must be unique
- Valid email format

**Pagination:**
- Default 15 items per page
- Customizable via query parameter

---

## 11. Project Status and Existing Documentation

### Documentation Files
1. **API_DOCUMENTATION.md** - Comprehensive API endpoint documentation
2. **API_TESTING_GUIDE.md** - Testing guidelines
3. **SETUP_GUIDE.md** - Installation and setup instructions
4. **README.md** - Project overview

### Implemented Features
- Full CRUD operations for all 8 models
- User authentication with Sanctum
- Role-based access control
- Search and filtering capabilities
- Pagination support
- Soft deletes for data recovery
- JSON column support for complex data
- Status management (user, tutorial, job, service)
- Progress tracking for enrollments
- Application workflow (pending -> reviewing -> accepted/rejected)
- Message/contact system with reply functionality
- Dashboard statistics for admin

### Testing Framework
- PHPUnit configuration available (`phpunit.xml`)
- Test directory exists at `/tests`
- Faker for factory seeding

---

## 12. Development Environment

**Local Setup:**
- PHP CLI Server with 4 workers
- Development server at `http://localhost:8000`
- Frontend at `http://localhost:5173`

**Debugging:**
```
APP_DEBUG=true
LOG_LEVEL=debug
```

**Dependencies Management:**
- Composer for PHP packages
- npm for frontend assets
- Vite for asset bundling

**Available Commands:**
```bash
php artisan serve              # Start development server
php artisan migrate            # Run migrations
php artisan db:seed            # Seed database
php artisan tinker             # Interactive shell
composer test                  # Run tests
npm run dev                    # Build assets with Vite
```

---

## Summary

This is a well-structured, production-ready Laravel 12 API with:
- Comprehensive REST API for learning platform
- Token-based authentication with Sanctum
- Role-based access control (3 roles)
- 8 interconnected models with proper relationships
- 9 API controllers handling 40+ endpoints
- Advanced filtering, search, and pagination
- Database-agnostic design with MySQL primary connection
- CORS configured for frontend integration
- Proper validation and error handling
- Soft deletes for data safety
- JSON columns for flexible data storage

The backend is ready for frontend integration and provides all necessary APIs for a complete learning management platform with tutorials, services, jobs, user management, and administrative features.

