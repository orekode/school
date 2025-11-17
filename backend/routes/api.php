<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\TutorialController;
use App\Http\Controllers\Api\ServiceController;
use App\Http\Controllers\Api\JobController;
use App\Http\Controllers\Api\EnrollmentController;
use App\Http\Controllers\Api\BookingController;
use App\Http\Controllers\Api\ApplicationController;
use App\Http\Controllers\Api\MessageController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\CategoryController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

// Public routes
Route::prefix('v1')->group(function () {

    // Authentication
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);

    // Public listings
    Route::get('/tutorials', [TutorialController::class, 'index']);
    Route::get('/tutorials/{id}', [TutorialController::class, 'show']);

    Route::get('/services', [ServiceController::class, 'index']);
    Route::get('/services/{id}', [ServiceController::class, 'show']);

    Route::get('/jobs', [JobController::class, 'index']);
    Route::get('/jobs/{id}', [JobController::class, 'show']);

    // Categories (public read access)
    Route::get('/categories', [CategoryController::class, 'index']);
    Route::get('/categories/{id}', [CategoryController::class, 'show']);

    // Contact form (public)
    Route::post('/messages', [MessageController::class, 'store']);
});

// Protected routes - Require authentication
Route::prefix('v1')->middleware(['auth:sanctum', App\Http\Middleware\CheckUserStatus::class])->group(function () {

    // Auth & Profile
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);
    Route::put('/profile', [AuthController::class, 'updateProfile']);
    Route::post('/change-password', [AuthController::class, 'changePassword']);

    // Enrollments
    Route::get('/enrollments', [EnrollmentController::class, 'index']);
    Route::post('/enrollments', [EnrollmentController::class, 'store']);
    Route::get('/enrollments/{id}', [EnrollmentController::class, 'show']);
    Route::put('/enrollments/{id}/progress', [EnrollmentController::class, 'updateProgress']);
    Route::post('/enrollments/{id}/cancel', [EnrollmentController::class, 'cancel']);

    // Bookings
    Route::get('/bookings', [BookingController::class, 'index']);
    Route::post('/bookings', [BookingController::class, 'store']);
    Route::get('/bookings/{id}', [BookingController::class, 'show']);
    Route::put('/bookings/{id}', [BookingController::class, 'update']);
    Route::post('/bookings/{id}/cancel', [BookingController::class, 'cancel']);

    // Applications
    Route::get('/applications', [ApplicationController::class, 'index']);
    Route::post('/applications', [ApplicationController::class, 'store']);
    Route::get('/applications/{id}', [ApplicationController::class, 'show']);
    Route::get('/applications/{id}/resume', [ApplicationController::class, 'downloadResume']);
});

// Admin only routes
Route::prefix('v1/admin')->middleware(['auth:sanctum', App\Http\Middleware\CheckUserStatus::class, App\Http\Middleware\IsAdmin::class])->group(function () {

    // Dashboard
    Route::get('/dashboard/stats', [UserController::class, 'dashboardStats']);

    // Tutorials Management
    Route::get('/tutorials/stats', [TutorialController::class, 'stats']);
    Route::post('/tutorials', [TutorialController::class, 'store']);
    Route::put('/tutorials/{id}', [TutorialController::class, 'update']);
    Route::delete('/tutorials/{id}', [TutorialController::class, 'destroy']);

    // Services Management
    Route::get('/services/stats', [ServiceController::class, 'stats']);
    Route::post('/services', [ServiceController::class, 'store']);
    Route::put('/services/{id}', [ServiceController::class, 'update']);
    Route::delete('/services/{id}', [ServiceController::class, 'destroy']);

    // Jobs Management
    Route::get('/jobs/stats', [JobController::class, 'stats']);
    Route::post('/jobs', [JobController::class, 'store']);
    Route::put('/jobs/{id}', [JobController::class, 'update']);
    Route::delete('/jobs/{id}', [JobController::class, 'destroy']);

    // Enrollments Management
    Route::get('/enrollments/stats', [EnrollmentController::class, 'stats']);
    Route::get('/enrollments', [EnrollmentController::class, 'index']);

    // Bookings Management
    Route::get('/bookings/stats', [BookingController::class, 'stats']);
    Route::get('/bookings', [BookingController::class, 'index']);
    Route::post('/bookings/{id}/complete', [BookingController::class, 'complete']);

    // Applications Management
    Route::get('/applications/stats', [ApplicationController::class, 'stats']);
    Route::get('/applications', [ApplicationController::class, 'index']);
    Route::put('/applications/{id}/status', [ApplicationController::class, 'updateStatus']);

    // Messages Management
    Route::get('/messages', [MessageController::class, 'index']);
    Route::get('/messages/stats', [MessageController::class, 'stats']);
    Route::get('/messages/{id}', [MessageController::class, 'show']);
    Route::post('/messages/{id}/reply', [MessageController::class, 'reply']);
    Route::post('/messages/{id}/toggle-read', [MessageController::class, 'toggleRead']);
    Route::delete('/messages/{id}', [MessageController::class, 'destroy']);

    // Users Management
    Route::get('/users', [UserController::class, 'index']);
    Route::get('/users/stats', [UserController::class, 'stats']);
    Route::get('/users/{id}', [UserController::class, 'show']);
    Route::put('/users/{id}/status', [UserController::class, 'updateStatus']);
    Route::put('/users/{id}/role', [UserController::class, 'updateRole']);
    Route::delete('/users/{id}', [UserController::class, 'destroy']);

    // Categories Management
    Route::post('/categories', [CategoryController::class, 'store']);
    Route::put('/categories/{id}', [CategoryController::class, 'update']);
    Route::delete('/categories/{id}', [CategoryController::class, 'destroy']);
});
