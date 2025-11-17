<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Hash;

class UserController extends Controller
{
    /**
     * Display a listing of users
     */
    public function index(Request $request)
    {
        $query = User::query();

        // Filter by role
        if ($request->has('role') && $request->role !== 'all') {
            $query->byRole($request->role);
        }

        // Filter by status
        if ($request->has('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        // Search
        if ($request->has('search')) {
            $query->search($request->search);
        }

        // Sort
        $sortBy = $request->get('sort_by', 'created_at');
        $sortOrder = $request->get('sort_order', 'desc');
        $query->orderBy($sortBy, $sortOrder);

        $users = $query->paginate($request->get('per_page', 15));

        return response()->json([
            'success' => true,
            'data' => $users,
        ]);
    }

    /**
     * Display the specified user with their activities
     */
    public function show($id)
    {
        $user = User::with([
            'enrollments.tutorial',
            'applications.job',
            'bookings.service'
        ])->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $user,
        ]);
    }

    /**
     * Update user status (activate/suspend)
     */
    public function updateStatus(Request $request, $id)
    {
        $user = User::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'status' => 'required|in:active,suspended,pending',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation errors',
                'errors' => $validator->errors(),
            ], 422);
        }

        // Prevent self-suspension
        if ($user->id === $request->user()->id && $request->status === 'suspended') {
            return response()->json([
                'success' => false,
                'message' => 'You cannot suspend your own account',
            ], 400);
        }

        $user->update(['status' => $request->status]);

        // Revoke tokens if suspended
        if ($request->status === 'suspended') {
            $user->tokens()->delete();
        }

        return response()->json([
            'success' => true,
            'message' => "User status updated to {$request->status}",
            'data' => $user,
        ]);
    }

    /**
     * Update user role
     */
    public function updateRole(Request $request, $id)
    {
        $user = User::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'role' => 'required|in:student,instructor,admin',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation errors',
                'errors' => $validator->errors(),
            ], 422);
        }

        // Prevent self-role change
        if ($user->id === $request->user()->id) {
            return response()->json([
                'success' => false,
                'message' => 'You cannot change your own role',
            ], 400);
        }

        $user->update(['role' => $request->role]);

        return response()->json([
            'success' => true,
            'message' => "User role updated to {$request->role}",
            'data' => $user,
        ]);
    }

    /**
     * Delete user
     */
    public function destroy($id)
    {
        $user = User::findOrFail($id);

        // Prevent self-deletion
        if ($user->id === auth()->id()) {
            return response()->json([
                'success' => false,
                'message' => 'You cannot delete your own account',
            ], 400);
        }

        $user->delete();

        return response()->json([
            'success' => true,
            'message' => 'User deleted successfully',
        ]);
    }

    /**
     * Get user statistics
     */
    public function stats()
    {
        $stats = [
            'total' => User::count(),
            'active' => User::where('status', 'active')->count(),
            'suspended' => User::where('status', 'suspended')->count(),
            'pending' => User::where('status', 'pending')->count(),
            'students' => User::where('role', 'student')->count(),
            'instructors' => User::where('role', 'instructor')->count(),
            'admins' => User::where('role', 'admin')->count(),
        ];

        return response()->json([
            'success' => true,
            'data' => $stats,
        ]);
    }

    /**
     * Get dashboard statistics (for admin)
     */
    public function dashboardStats()
    {
        $stats = [
            'users' => [
                'total' => User::count(),
                'new_this_month' => User::whereMonth('created_at', now()->month)->count(),
            ],
            'enrollments' => [
                'total' => \App\Models\Enrollment::count(),
                'active' => \App\Models\Enrollment::where('status', 'active')->count(),
                'revenue' => \App\Models\Enrollment::sum('price_paid'),
            ],
            'applications' => [
                'total' => \App\Models\Application::count(),
                'pending' => \App\Models\Application::where('status', 'pending')->count(),
            ],
            'bookings' => [
                'total' => \App\Models\Booking::count(),
                'upcoming' => \App\Models\Booking::upcoming()->count(),
                'revenue' => \App\Models\Booking::sum('price_paid'),
            ],
            'messages' => [
                'total' => \App\Models\Message::count(),
                'unread' => \App\Models\Message::unread()->count(),
            ],
        ];

        return response()->json([
            'success' => true,
            'data' => $stats,
        ]);
    }
}
