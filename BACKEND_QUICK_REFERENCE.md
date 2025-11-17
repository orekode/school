# Backend Quick Reference Guide

## Key Statistics
- **Framework:** Laravel 12.0
- **PHP:** 8.2+
- **Models:** 8 (User, Tutorial, Service, Job, Enrollment, Booking, Application, Message)
- **Controllers:** 9 API controllers (1,839 lines total)
- **API Endpoints:** 40+ routes across public, protected, and admin
- **Migrations:** 12 database migrations
- **Database:** MySQL (local: school_db)

## Database Tables & Models
| Model | Table | Purpose | Relationships |
|-------|-------|---------|---|
| User | users | Users & auth | enrollments, applications, bookings, created* |
| Tutorial | tutorials | Courses/training | enrollments, creator |
| Service | services | Professional services | bookings, creator |
| Job | job_postings | Job postings | applications, creator |
| Enrollment | enrollments | Course enrollment | user, tutorial |
| Booking | bookings | Service booking | user, service |
| Application | applications | Job applications | user, job, reviewer |
| Message | messages | Contact messages | replier |

## API Route Structure

### Public Routes (No Auth Required)
- POST /api/v1/register
- POST /api/v1/login
- GET /api/v1/tutorials, /tutorials/{id}
- GET /api/v1/services, /services/{id}
- GET /api/v1/jobs, /jobs/{id}
- POST /api/v1/messages

### Protected Routes (Auth Required)
- POST /api/v1/logout
- GET /api/v1/me
- PUT /api/v1/profile
- POST /api/v1/change-password
- GET|POST /api/v1/enrollments*
- GET|POST /api/v1/bookings*
- GET|POST /api/v1/applications*

### Admin Routes (Auth + Admin Role Required)
- GET /api/v1/admin/dashboard/stats
- CRUD /api/v1/admin/tutorials, /services, /jobs
- GET /api/v1/admin/{resource}/stats
- PUT /api/v1/admin/users/{id}/status|role
- GET|POST|DELETE /api/v1/admin/messages*
- GET|PUT|DELETE /api/v1/admin/users*

## Key Controllers & Methods

### AuthController
- register() - Create new user account
- login() - Authenticate user
- logout() - Revoke token
- me() - Get current user + relationships
- updateProfile() - Update user details
- changePassword() - Change password (invalidates tokens)

### Tutorial|Service|Job|Enrollment|Booking|Application Controllers
- index() - List with search/filter/pagination
- show() - Get details with relationships
- store() - Create (admin-only for content)
- update() - Update (admin-only for content)
- destroy() - Delete (soft delete)
- stats() - Statistics (admin-only)

### UserController
- index() - List all users
- show() - User details
- updateStatus() - active|suspended|pending
- updateRole() - student|instructor|admin
- destroy() - Soft delete
- dashboardStats() - Admin dashboard data

### MessageController
- store() - Submit contact form (public)
- index() - List messages (admin)
- reply() - Reply to message (admin)
- toggleRead() - Mark read/unread (admin)

## Authentication & Authorization

### Auth Method: Sanctum (Token-Based)
- Header: `Authorization: Bearer {token}`
- Token format: `{id}|{hash}`
- Storage: personal_access_tokens table
- Expiration: None (configurable)

### Middleware
- `auth:sanctum` - Verify token
- `CheckUserStatus` - Block suspended users
- `IsAdmin` - Require admin role

### User Roles
1. **student** - Default, enroll in courses, apply for jobs
2. **instructor** - Create tutorials/services
3. **admin** - Full access, manage content & users

### User Status
1. **active** - Full access
2. **pending** - Can login but limited access
3. **suspended** - No access to protected routes

## Database Configuration

**Current:** MySQL (via Docker)
```
DB_CONNECTION=mysql
DB_HOST=school_db
DB_PORT=3306
DB_DATABASE=school_db
DB_USERNAME=school_user
```

**Supported:** SQLite, MySQL, MariaDB, PostgreSQL, SQL Server

## CORS Configuration
- Paths: `api/*`, `sanctum/csrf-cookie`
- Origins: `*` (all allowed)
- Methods: `*` (all allowed)
- Headers: `*` (all allowed)
- Credentials: false (token-based)

## Query Parameters (All Endpoints)
- `search` - Full text search
- `category` - Filter by category
- `level` - Filter by level (tutorials)
- `type` - Filter by type (jobs)
- `status` - Filter by status
- `sort_by` - Sort field (default: created_at)
- `sort_order` - asc|desc (default: desc)
- `per_page` - Items per page (default: 15)

## File Locations Quick Map

| Path | Purpose |
|------|---------|
| `/app/Models` | 8 Eloquent models |
| `/app/Http/Controllers/Api` | 9 API controllers |
| `/app/Http/Middleware` | IsAdmin, CheckUserStatus |
| `/database/migrations` | 12 migration files |
| `/routes/api.php` | API route definitions |
| `/config/cors.php` | CORS settings |
| `/config/sanctum.php` | Sanctum auth config |
| `/config/database.php` | Database connections |
| `/.env` | Environment variables |

## Common Tasks

### Start Development Server
```bash
cd backend
php artisan serve
# http://localhost:8000
```

### Run Migrations
```bash
php artisan migrate
```

### Reset Database
```bash
php artisan migrate:refresh --seed
```

### Create New Model
```bash
php artisan make:model ModelName -m -c
```

### Interactive Shell
```bash
php artisan tinker
```

### Run Tests
```bash
composer test
```

## JSON Columns (Flexible Data Storage)
- `Tutorial.curriculum` - Sections & lessons
- `Tutorial.learning_outcomes` - Course outcomes
- `Enrollment.quiz_scores` - Quiz results
- `Enrollment.completed_lesson_ids` - Completed lessons
- `Job.requirements`, `responsibilities`, `benefits`
- `Service.features`, `requirements`
- `Application.experience`, `education`, `skills`

## Validation Rules

### Password
- Minimum 8 characters
- Must be confirmed (password_confirmation)
- Hashed with bcrypt (12 rounds)

### Email
- Must be unique
- Valid email format

### File Uploads
- Resume in applications (multipart/form-data)
- Stored in `/storage/app/resumes`

## Response Format (All Endpoints)

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { /* resource(s) */ }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error description",
  "errors": {
    "field": ["Validation error"]
  }
}
```

### HTTP Status Codes
- 200 - OK
- 201 - Created
- 400 - Bad Request
- 401 - Unauthorized (missing/invalid token)
- 403 - Forbidden (wrong role/suspended)
- 404 - Not Found
- 422 - Validation Error
- 500 - Server Error

## Relationships Map

```
User
  - hasMany Enrollments
  - hasMany Bookings
  - hasMany Applications
  - hasMany Tutorials (as creator)
  - hasMany Services (as creator)
  - hasMany Jobs (as creator)
  - hasMany Applications (as reviewer)
  - hasMany Messages (as replier)

Tutorial
  - hasMany Enrollments
  - belongsTo User (creator)

Service
  - hasMany Bookings
  - belongsTo User (creator)

Job
  - hasMany Applications
  - belongsTo User (creator)

Enrollment
  - belongsTo User
  - belongsTo Tutorial

Booking
  - belongsTo User
  - belongsTo Service

Application
  - belongsTo User
  - belongsTo Job
  - belongsTo User (reviewer)

Message
  - belongsTo User (replier)
```

## Soft Deletes (Data Recovery)
All custom models use soft deletes:
- deleted_at timestamp (NULL = not deleted)
- Data recoverable via restore()
- Queries exclude soft deleted by default

## Scopes (Query Shortcuts)
- User: `active()`, `byRole()`, `search()`
- Tutorial: `published()`, `byCategory()`, `byLevel()`, `search()`
- Service: `available()`, `byCategory()`, `search()`
- Job: `active()`, `byType()`, `search()`
- Enrollment: `active()`, `completed()`, `byStatus()`
- Booking: `scheduled()`, `completed()`, `upcoming()`, `past()`, `byStatus()`
- Application: `pending()`, `reviewing()`, `accepted()`, `rejected()`, `byStatus()`
- Message: `unread()`, `read()`, `replied()`, `unreplied()`

## Development Notes

### Environment File (.env)
- Already configured for local development
- Frontend URL: http://localhost:5173
- Backend URL: http://localhost:8000
- Database: MySQL (Docker container)

### Debug Mode
```
APP_DEBUG=true
LOG_LEVEL=debug
```

### Session & Caching
- SESSION_DRIVER: database
- CACHE_STORE: database
- QUEUE_CONNECTION: database

### Mail (Development)
- MAIL_MAILER: log (writes to log files)
- Change to SMTP for production

---

## Frontend Integration Points

**Sanctum Stateful Domains:**
```
localhost:5173, localhost:3000
```

**CORS:**
- All origins allowed
- All methods allowed
- All headers allowed

**Token Storage:**
- Store in localStorage or sessionStorage
- Send in Authorization header
- Delete on logout

**User Activation Flow:**
1. User registers (status: pending)
2. Admin activates (status: active)
3. User can now use full platform

---

## Common Issues & Solutions

### Issue: "Unauthorized"
- Check token in Authorization header
- Verify token not expired
- Login again if needed

### Issue: "Forbidden"
- Check user role (admin required)
- Check user status (suspended blocks access)
- Verify admin role set correctly

### Issue: "Not Found"
- Verify correct resource ID
- Soft deleted resources need special query
- Check resource hasn't been deleted

### Issue: Validation Error (422)
- Review errors in response
- Check required fields
- Verify email uniqueness for registration
- Verify password confirmation matches

