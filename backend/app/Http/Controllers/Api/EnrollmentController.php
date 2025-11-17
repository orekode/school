<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Enrollment;
use App\Models\Tutorial;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

class EnrollmentController extends Controller
{
    /**
     * Display a listing of enrollments
     */
    public function index(Request $request)
    {
        $query = Enrollment::query()->with(['user', 'tutorial']);

        // Filter by user (for student view)
        if ($request->has('user_id')) {
            $query->where('user_id', $request->user_id);
        }

        // Filter by tutorial
        if ($request->has('tutorial_id')) {
            $query->where('tutorial_id', $request->tutorial_id);
        }

        // Filter by status
        if ($request->has('status') && $request->status !== 'all') {
            $query->byStatus($request->status);
        }

        // Search by student name or tutorial title
        if ($request->has('search')) {
            $query->whereHas('user', function ($q) use ($request) {
                $q->where('name', 'like', "%{$request->search}%")
                  ->orWhere('email', 'like', "%{$request->search}%");
            })->orWhereHas('tutorial', function ($q) use ($request) {
                $q->where('title', 'like', "%{$request->search}%");
            });
        }

        // Sort
        $sortBy = $request->get('sort_by', 'created_at');
        $sortOrder = $request->get('sort_order', 'desc');
        $query->orderBy($sortBy, $sortOrder);

        $enrollments = $query->paginate($request->get('per_page', 15));

        return response()->json([
            'success' => true,
            'data' => $enrollments,
        ]);
    }

    /**
     * Store a newly created enrollment
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'tutorial_id' => 'required|exists:tutorials,id',
            'current_education' => 'nullable|string|max:255',
            'experience' => 'nullable|string',
            'learning_goals' => 'nullable|string',
            'payment_method' => 'nullable|string|max:50',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation errors',
                'errors' => $validator->errors(),
            ], 422);
        }

        $tutorial = Tutorial::findOrFail($request->tutorial_id);

        // Check if already enrolled
        $existing = Enrollment::where('user_id', $request->user()->id)
            ->where('tutorial_id', $tutorial->id)
            ->first();

        if ($existing) {
            return response()->json([
                'success' => false,
                'message' => 'You are already enrolled in this tutorial',
            ], 409);
        }

        $enrollment = Enrollment::create([
            'user_id' => $request->user()->id,
            'tutorial_id' => $tutorial->id,
            'current_education' => $request->current_education,
            'experience' => $request->experience,
            'learning_goals' => $request->learning_goals,
            'price_paid' => $tutorial->price,
            'payment_method' => $request->payment_method ?? 'credit_card',
            'transaction_id' => 'TXN-' . strtoupper(Str::random(16)),
            'status' => 'active',
        ]);

        // Update tutorial enrollment count
        $tutorial->increment('enrollments_count');

        return response()->json([
            'success' => true,
            'message' => 'Enrollment successful',
            'data' => $enrollment->load(['tutorial', 'user']),
        ], 201);
    }

    /**
     * Display the specified enrollment
     */
    public function show($id)
    {
        $enrollment = Enrollment::with(['user', 'tutorial'])->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $enrollment,
        ]);
    }

    /**
     * Update enrollment progress
     */
    public function updateProgress(Request $request, $id)
    {
        $enrollment = Enrollment::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'lesson_id' => 'sometimes|string',
            'quiz_score' => 'sometimes|array',
            'quiz_score.quiz' => 'required_with:quiz_score|string',
            'quiz_score.score' => 'required_with:quiz_score|integer|min:0|max:100',
            'quiz_score.date' => 'required_with:quiz_score|date',
            'time_spent_minutes' => 'sometimes|integer|min:0',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation errors',
                'errors' => $validator->errors(),
            ], 422);
        }

        // Mark lesson as complete
        if ($request->has('lesson_id')) {
            $enrollment->markLessonComplete($request->lesson_id);
        }

        // Add quiz score
        if ($request->has('quiz_score')) {
            $quizScores = $enrollment->quiz_scores ?? [];
            $quizScores[] = $request->quiz_score;
            $enrollment->quiz_scores = $quizScores;
        }

        // Update time spent
        if ($request->has('time_spent_minutes')) {
            $enrollment->time_spent_minutes += $request->time_spent_minutes;
        }

        $enrollment->last_accessed_at = now();
        $enrollment->save();

        return response()->json([
            'success' => true,
            'message' => 'Progress updated successfully',
            'data' => $enrollment,
        ]);
    }

    /**
     * Cancel enrollment
     */
    public function cancel($id)
    {
        $enrollment = Enrollment::findOrFail($id);

        if ($enrollment->status === 'cancelled') {
            return response()->json([
                'success' => false,
                'message' => 'Enrollment is already cancelled',
            ], 400);
        }

        $enrollment->update(['status' => 'cancelled']);

        // Decrement tutorial enrollment count
        $enrollment->tutorial->decrement('enrollments_count');

        return response()->json([
            'success' => true,
            'message' => 'Enrollment cancelled successfully',
            'data' => $enrollment,
        ]);
    }

    /**
     * Get enrollment statistics
     */
    public function stats()
    {
        $stats = [
            'total' => Enrollment::count(),
            'active' => Enrollment::where('status', 'active')->count(),
            'completed' => Enrollment::where('status', 'completed')->count(),
            'cancelled' => Enrollment::where('status', 'cancelled')->count(),
            'total_revenue' => Enrollment::sum('price_paid'),
            'average_progress' => round(Enrollment::avg('progress'), 1),
        ];

        return response()->json([
            'success' => true,
            'data' => $stats,
        ]);
    }
}
