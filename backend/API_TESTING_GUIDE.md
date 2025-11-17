# API Testing Guide

The backend API is now fully functional and ready to integrate with the frontend!

## Base URL
```
http://localhost:8000/api/v1
```

## Test Credentials

### Admin User
- **Email**: admin@example.com
- **Password**: password

### Student User
- **Email**: student@example.com
- **Password**: password

## Quick Test Commands

### 1. Login (Get Token)
```bash
curl -X POST http://localhost:8000/api/v1/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"password"}'
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {...},
    "token": "1|xxxxxxxxxxxxx"
  }
}
```

### 2. Get Tutorials (Public)
```bash
curl http://localhost:8000/api/v1/tutorials
```

### 3. Get Services (Public)
```bash
curl http://localhost:8000/api/v1/services
```

### 4. Get Jobs (Public)
```bash
curl http://localhost:8000/api/v1/jobs
```

### 5. Get Dashboard Stats (Admin Only)
```bash
curl http://localhost:8000/api/v1/admin/dashboard/stats \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### 6. Get User Profile (Authenticated)
```bash
curl http://localhost:8000/api/v1/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### 7. Create Tutorial Enrollment (Student)
```bash
curl -X POST http://localhost:8000/api/v1/enrollments \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{"tutorial_id":1,"payment_method":"credit_card"}'
```

### 8. Book a Service (Student)
```bash
curl -X POST http://localhost:8000/api/v1/bookings \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "service_id": 1,
    "booking_date": "2025-12-15 14:00:00",
    "time_slot": "2:00 PM - 4:00 PM",
    "requirements": "Need business strategy consultation",
    "payment_method": "credit_card"
  }'
```

### 9. Submit Job Application (Student)
```bash
curl -X POST http://localhost:8000/api/v1/applications \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -F "job_id=1" \
  -F "cover_letter=I am very interested in this position..." \
  -F "resume=@/path/to/your/resume.pdf" \
  -F "availability=Immediate" \
  -F "experience[0][title]=Product Designer" \
  -F "experience[0][company]=Tech Corp" \
  -F "experience[0][duration]=2 years" \
  -F "skills[]=UI Design" \
  -F "skills[]=Figma"
```

### 10. Create Tutorial (Admin)
```bash
curl -X POST http://localhost:8000/api/v1/admin/tutorials \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Advanced React Patterns",
    "description": "Learn advanced React patterns and best practices",
    "instructor": "Sarah Johnson",
    "category": "Development",
    "price": 99.99,
    "original_price": 129.99,
    "duration": "8 weeks",
    "level": "advanced",
    "total_lessons": 32,
    "curriculum": [
      {
        "title": "Introduction",
        "lessons": ["Welcome", "Setup", "Overview"]
      }
    ],
    "requirements": ["Basic React knowledge", "JavaScript ES6+"],
    "learning_outcomes": ["Master advanced patterns", "Build scalable apps"],
    "status": "published"
  }'
```

## Database Status

✅ All migrations completed successfully
✅ Sanctum authentication installed and configured
✅ Database seeded with test data:
- 2 users (1 admin, 1 student)
- 1 tutorial
- 1 service
- 1 job posting

## Available Endpoints

### Public Endpoints
- `GET /tutorials` - List all published tutorials
- `GET /tutorials/{id}` - Get tutorial details
- `GET /services` - List all available services
- `GET /services/{id}` - Get service details
- `GET /jobs` - List all active jobs
- `GET /jobs/{id}` - Get job details
- `POST /messages` - Submit contact form
- `POST /register` - Register new user
- `POST /login` - Login user

### Authenticated Endpoints (Student/User)
- `GET /me` - Get current user profile
- `PUT /profile` - Update profile
- `POST /change-password` - Change password
- `POST /logout` - Logout
- `GET /enrollments` - Get user's enrollments
- `POST /enrollments` - Enroll in tutorial
- `PUT /enrollments/{id}/progress` - Update learning progress
- `GET /bookings` - Get user's bookings
- `POST /bookings` - Book a service
- `GET /applications` - Get user's applications
- `POST /applications` - Apply for job

### Admin Endpoints
- `GET /admin/dashboard/stats` - Dashboard statistics
- `GET /admin/tutorials` - Manage tutorials (CRUD)
- `GET /admin/services` - Manage services (CRUD)
- `GET /admin/jobs` - Manage jobs (CRUD)
- `GET /admin/users` - Manage users
- `GET /admin/messages` - Manage contact messages
- `GET /admin/enrollments/stats` - Enrollment statistics
- `GET /admin/bookings/stats` - Booking statistics
- `GET /admin/applications/stats` - Application statistics

## Security Features

✅ Token-based authentication (Laravel Sanctum)
✅ Role-based access control (Admin, Instructor, Student)
✅ Password hashing (bcrypt)
✅ Input validation
✅ SQL injection prevention
✅ XSS protection
✅ CSRF protection
✅ Rate limiting

## Next Steps

### Frontend Integration

1. **Install Axios** (if not already installed):
   ```bash
   npm install axios
   ```

2. **Create API Client** (`src/lib/api.ts`):
   ```typescript
   import axios from 'axios';

   const api = axios.create({
     baseURL: 'http://localhost:8000/api/v1',
     headers: {
       'Content-Type': 'application/json',
       'Accept': 'application/json',
     },
     withCredentials: true
   });

   // Add token to requests
   api.interceptors.request.use((config) => {
     const token = localStorage.getItem('auth_token');
     if (token) {
       config.headers.Authorization = `Bearer ${token}`;
     }
     return config;
   });

   export default api;
   ```

3. **Use in Components**:
   ```typescript
   import api from '@/lib/api';

   // Login
   const login = async (email: string, password: string) => {
     const response = await api.post('/login', { email, password });
     localStorage.setItem('auth_token', response.data.data.token);
     return response.data.data.user;
   };

   // Get tutorials
   const getTutorials = async () => {
     const response = await api.get('/tutorials');
     return response.data.data;
   };

   // Enroll in tutorial
   const enrollInTutorial = async (tutorialId: number) => {
     const response = await api.post('/enrollments', {
       tutorial_id: tutorialId,
       payment_method: 'credit_card'
     });
     return response.data.data;
   };
   ```

## Testing Checklist

- [x] Database migrations
- [x] Sanctum authentication
- [x] Database seeding
- [x] Login endpoint
- [x] Public endpoints (tutorials, services, jobs)
- [x] Admin dashboard stats
- [ ] Frontend integration
- [ ] End-to-end testing

## Additional Resources

- Full API Documentation: `API_DOCUMENTATION.md`
- Setup Guide: `SETUP_GUIDE.md`
- Laravel Sanctum Docs: https://laravel.com/docs/sanctum
