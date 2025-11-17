# Learning Platform API Documentation

A comprehensive REST API for managing tutorials, services, jobs, enrollments, bookings, and applications.

## Table of Contents
- [Setup Instructions](#setup-instructions)
- [Authentication](#authentication)
- [API Endpoints](#api-endpoints)
- [Error Handling](#error-handling)
- [Security Features](#security-features)

## Setup Instructions

### Prerequisites
- PHP 8.2+
- Composer
- MySQL/PostgreSQL
- Laravel 11

### Installation

1. **Install Dependencies**
```bash
composer install
```

2. **Environment Configuration**
```bash
cp .env.example .env
```

Update `.env` with your database credentials:
```
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=learning_platform
DB_USERNAME=your_username
DB_PASSWORD=your_password

# Frontend URL for CORS
SANCTUM_STATEFUL_DOMAINS=localhost:5173
SESSION_DOMAIN=localhost
```

3. **Generate Application Key**
```bash
php artisan key:generate
```

4. **Run Migrations**
```bash
php artisan migrate
```

5. **Seed Database** (Optional - for testing)
```bash
php artisan db:seed
```

This creates:
- Admin: `admin@example.com` / `password`
- Student: `student@example.com` / `password`

6. **Create Storage Link**
```bash
php artisan storage:link
```

7. **Start Development Server**
```bash
php artisan serve
```

API will be available at: `http://localhost:8000/api/v1`

## Authentication

This API uses Laravel Sanctum for token-based authentication.

### Register
```http
POST /api/v1/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "password_confirmation": "password123",
  "phone": "+1 555-0100",
  "location": "New York, NY",
  "role": "student"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Registration successful. Your account is pending activation.",
  "data": {
    "user": {...},
    "token": "1|xxxxxxxxxxxxx"
  }
}
```

### Login
```http
POST /api/v1/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {...},
    "token": "2|xxxxxxxxxxxxx"
  }
}
```

### Using the Token
Include the token in all authenticated requests:
```http
Authorization: Bearer {your-token}
```

### Logout
```http
POST /api/v1/logout
Authorization: Bearer {token}
```

## API Endpoints

### Public Endpoints

#### Tutorials
```http
GET /api/v1/tutorials
GET /api/v1/tutorials/{id}

# Query Parameters:
?search=react
&category=Development
&level=beginner
&status=published
&sort_by=created_at
&sort_order=desc
&per_page=15
```

#### Services
```http
GET /api/v1/services
GET /api/v1/services/{id}

# Query Parameters:
?search=consulting
&category=Business
&status=available
```

#### Jobs
```http
GET /api/v1/jobs
GET /api/v1/jobs/{id}

# Query Parameters:
?search=designer
&type=full-time
&status=active
```

#### Contact Form
```http
POST /api/v1/messages

{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "phone": "+1 555-0200",
  "subject": "Question about React course",
  "message": "I would like to know more..."
}
```

### Protected Endpoints (Require Authentication)

#### User Profile
```http
GET /api/v1/me
PUT /api/v1/profile
POST /api/v1/change-password

# Update Profile:
{
  "name": "John Updated",
  "phone": "+1 555-0100",
  "location": "Boston, MA"
}

# Change Password:
{
  "current_password": "oldpassword",
  "password": "newpassword",
  "password_confirmation": "newpassword"
}
```

#### Enrollments
```http
GET /api/v1/enrollments
POST /api/v1/enrollments
GET /api/v1/enrollments/{id}
PUT /api/v1/enrollments/{id}/progress
POST /api/v1/enrollments/{id}/cancel

# Create Enrollment:
{
  "tutorial_id": 1,
  "payment_method": "credit_card"
}

# Update Progress:
{
  "lesson_id": "lesson-123",
  "quiz_score": {
    "quiz": "Introduction Quiz",
    "score": 92,
    "date": "2024-01-20"
  },
  "time_spent_minutes": 45
}
```

#### Bookings
```http
GET /api/v1/bookings
POST /api/v1/bookings
GET /api/v1/bookings/{id}
PUT /api/v1/bookings/{id}
POST /api/v1/bookings/{id}/cancel

# Create Booking:
{
  "service_id": 1,
  "booking_date": "2024-02-15 14:00:00",
  "time_slot": "2:00 PM - 4:00 PM",
  "requirements": "Need help with business strategy",
  "payment_method": "credit_card"
}
```

#### Applications
```http
GET /api/v1/applications
POST /api/v1/applications
GET /api/v1/applications/{id}
GET /api/v1/applications/{id}/resume

# Create Application (multipart/form-data):
{
  "job_id": 1,
  "cover_letter": "I am interested in...",
  "resume": <file>,
  "portfolio_url": "https://portfolio.com",
  "experience": [...],
  "education": [...],
  "skills": [...],
  "availability": "Immediate"
}
```

### Admin Endpoints (Require Admin Role)

#### Dashboard
```http
GET /api/v1/admin/dashboard/stats
```

#### Tutorial Management
```http
GET /api/v1/admin/tutorials/stats
POST /api/v1/admin/tutorials
PUT /api/v1/admin/tutorials/{id}
DELETE /api/v1/admin/tutorials/{id}

# Create/Update Tutorial:
{
  "title": "Advanced React Patterns",
  "description": "Learn advanced React patterns",
  "instructor": "Sarah Johnson",
  "category": "Development",
  "price": 99.99,
  "original_price": 129.99,
  "duration": "8 weeks",
  "level": "advanced",
  "total_lessons": 32,
  "curriculum": [...],
  "requirements": [...],
  "learning_outcomes": [...],
  "status": "published"
}
```

#### Service Management
```http
GET /api/v1/admin/services/stats
POST /api/v1/admin/services
PUT /api/v1/admin/services/{id}
DELETE /api/v1/admin/services/{id}
```

#### Job Management
```http
GET /api/v1/admin/jobs/stats
POST /api/v1/admin/jobs
PUT /api/v1/admin/jobs/{id}
DELETE /api/v1/admin/jobs/{id}
```

#### User Management
```http
GET /api/v1/admin/users
GET /api/v1/admin/users/stats
GET /api/v1/admin/users/{id}
PUT /api/v1/admin/users/{id}/status
PUT /api/v1/admin/users/{id}/role
DELETE /api/v1/admin/users/{id}

# Update Status:
{
  "status": "active" | "suspended" | "pending"
}

# Update Role:
{
  "role": "student" | "instructor" | "admin"
}
```

#### Message Management
```http
GET /api/v1/admin/messages
GET /api/v1/admin/messages/stats
GET /api/v1/admin/messages/{id}
POST /api/v1/admin/messages/{id}/reply
POST /api/v1/admin/messages/{id}/toggle-read
DELETE /api/v1/admin/messages/{id}

# Reply to Message:
{
  "reply": "Thank you for your message..."
}
```

#### Application Management
```http
GET /api/v1/admin/applications/stats
PUT /api/v1/admin/applications/{id}/status

# Update Application Status:

{
  "status": "pending" | "reviewing" | "accepted" | "rejected",
  "notes": "Optional admin notes"
}
```

#### Booking Management
```http
GET /api/v1/admin/bookings/stats
POST /api/v1/admin/bookings/{id}/complete
```

#### Enrollment Management
```http
GET /api/v1/admin/enrollments/stats
```

## Error Handling

All error responses follow this format:

```json
{
  "success": false,
  "message": "Error description",
  "errors": {
    "field": ["Validation error message"]
  }
}
```

### HTTP Status Codes
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict
- `422` - Validation Error
- `500` - Server Error

## Security Features

### Implemented Security Measures

1. **Authentication & Authorization**
   - Token-based authentication using Laravel Sanctum
   - Role-based access control (Student, Instructor, Admin)
   - User status checking (active, suspended, pending)

2. **Input Validation**
   - All inputs are validated using Laravel validation rules
   - SQL Injection prevention through Eloquent ORM
   - XSS prevention through output escaping

3. **Password Security**
   - Passwords hashed using bcrypt
   - Minimum 8 characters required
   - Password confirmation required

4. **CSRF Protection**
   - Enabled for all state-changing operations
   - CORS configured for frontend domain

5. **Rate Limiting**
   - API rate limiting implemented
   - Prevents brute force attacks

6. **Soft Deletes**
   - Data recovery possible
   - Audit trail maintained

7. **File Upload Security**
   - File type validation
   - Size limits enforced
   - Secure storage paths

8. **Query Optimization**
   - Eager loading to prevent N+1 queries
   - Indexed database columns
   - Pagination for large datasets

## Best Practices

1. **Always use HTTPS in production**
2. **Keep tokens secure** - never expose in client-side code
3. **Validate all user inputs** on both frontend and backend
4. **Use environment variables** for sensitive configuration
5. **Implement proper error logging** for production
6. **Regular security updates** for dependencies
7. **Backup database** regularly

## Support

For issues or questions:
- Check the error response for detailed information
- Review the validation rules in the API response
- Ensure proper authentication headers are included
- Verify user has appropriate role/permissions
