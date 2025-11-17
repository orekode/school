# Learning Platform Backend - Setup Guide

This is the Laravel backend API for the Learning Platform application.

## Quick Start

### 1. Install Dependencies
```bash
composer install
```

### 2. Environment Setup
```bash
cp .env.example .env
php artisan key:generate
```

### 3. Configure Database
Edit `.env` file with your database credentials:
```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=learning_platform
DB_USERNAME=your_username
DB_PASSWORD=your_password
```

### 4. Run Migrations
```bash
php artisan migrate
```

### 5. Seed Database (Optional)
```bash
php artisan db:seed
```

This creates test users:
- **Admin**: admin@example.com / password
- **Student**: student@example.com / password

### 6. Create Storage Link
```bash
php artisan storage:link
```

### 7. Start Server
```bash
php artisan serve
```

API available at: `http://localhost:8000/api/v1`

## Project Structure

```
backend/
├── app/
│   ├── Http/
│   │   ├── Controllers/
│   │   │   └── Api/          # API Controllers
│   │   └── Middleware/        # Custom Middleware
│   └── Models/                # Eloquent Models
├── database/
│   ├── migrations/            # Database Migrations
│   └── seeders/               # Database Seeders
├── routes/
│   └── api.php                # API Routes
└── API_DOCUMENTATION.md       # Full API Docs
```

## Available Models

- **User** - System users (students, instructors, admins)
- **Tutorial** - Online courses/tutorials
- **Service** - Professional services offered
- **Job** - Job postings
- **Enrollment** - Tutorial enrollments with progress tracking
- **Booking** - Service bookings
- **Application** - Job applications
- **Message** - Contact form messages

## API Features

### Security
✅ Token-based authentication (Laravel Sanctum)
✅ Role-based access control (Admin, Instructor, Student)
✅ Input validation and sanitization
✅ SQL injection prevention
✅ XSS protection
✅ CSRF protection
✅ Password hashing (bcrypt)
✅ Rate limiting

### Performance
✅ Database indexing
✅ Eager loading (N+1 prevention)
✅ Pagination
✅ Query optimization
✅ Soft deletes

### Features
✅ User management
✅ Tutorial CRUD operations
✅ Service management
✅ Job posting management
✅ Enrollment with progress tracking
✅ Booking system
✅ Application management with file uploads
✅ Contact form/messaging
✅ Dashboard statistics
✅ Search and filtering
✅ Status management

## Common Artisan Commands

```bash
# Clear all caches
php artisan optimize:clear

# Run migrations
php artisan migrate

# Rollback migrations
php artisan migrate:rollback

# Fresh migration with seed
php artisan migrate:fresh --seed

# Create new migration
php artisan make:migration create_table_name

# Create new model
php artisan make:model ModelName -m

# Create new controller
php artisan make:controller ControllerName

# List all routes
php artisan route:list
```

## Testing the API

### Using cURL

```bash
# Register
curl -X POST http://localhost:8000/api/v1/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"password","password_confirmation":"password"}'

# Login
curl -X POST http://localhost:8000/api/v1/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"password"}'

# Get Tutorials (with token)
curl http://localhost:8000/api/v1/tutorials \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Using Postman

1. Import the API routes
2. Set base URL: `http://localhost:8000/api/v1`
3. For authenticated requests:
   - Go to Authorization tab
   - Type: Bearer Token
   - Token: (paste your token)

## Deployment Checklist

### Before Deploying

- [ ] Set `APP_ENV=production`
- [ ] Set `APP_DEBUG=false`
- [ ] Generate new `APP_KEY`
- [ ] Configure production database
- [ ] Set up proper CORS domains
- [ ] Configure mail settings
- [ ] Set up file storage (S3, etc.)
- [ ] Enable HTTPS
- [ ] Configure rate limiting
- [ ] Set up logging
- [ ] Run `composer install --optimize-autoloader --no-dev`
- [ ] Run `php artisan config:cache`
- [ ] Run `php artisan route:cache`
- [ ] Run `php artisan view:cache`

### Production Environment Variables

```env
APP_ENV=production
APP_DEBUG=false
APP_URL=https://yourdomain.com
FRONTEND_URL=https://app.yourdomain.com

DB_CONNECTION=mysql
DB_HOST=your-production-db-host
DB_PORT=3306
DB_DATABASE=production_db
DB_USERNAME=production_user
DB_PASSWORD=secure_password

SESSION_DOMAIN=.yourdomain.com
SANCTUM_STATEFUL_DOMAINS=app.yourdomain.com

# Mail configuration
MAIL_MAILER=smtp
MAIL_HOST=smtp.mailtrap.io
MAIL_PORT=2525
MAIL_USERNAME=your_username
MAIL_PASSWORD=your_password
MAIL_ENCRYPTION=tls
```

## Troubleshooting

### Common Issues

**Issue: Migration fails**
```bash
# Clear cache and try again
php artisan config:clear
php artisan cache:clear
php artisan migrate
```

**Issue: 500 Internal Server Error**
```bash
# Check logs
tail -f storage/logs/laravel.log

# Check permissions
chmod -R 775 storage bootstrap/cache
```

**Issue: CORS errors**
- Verify `SANCTUM_STATEFUL_DOMAINS` in `.env`
- Check frontend URL configuration
- Ensure credentials are included in frontend requests

**Issue: Token not working**
```bash
# Clear config cache
php artisan config:clear
```

## Support & Documentation

- Full API Documentation: See `API_DOCUMENTATION.md`
- Laravel Documentation: https://laravel.com/docs
- Sanctum Documentation: https://laravel.com/docs/sanctum

## License

This project is proprietary software.
