<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Application;
use App\Models\Job;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Storage;

class ApplicationController extends Controller
{
    /**
     * Display a listing of applications
     */
    public function index(Request $request)
    {
        $query = Application::query()->with(['user', 'job', 'reviewer']);

        // Filter by user
        if ($request->has('user_id')) {
            $query->where('user_id', $request->user_id);
        }

        // Filter by job
        if ($request->has('job_id')) {
            $query->where('job_id', $request->job_id);
        }

        // Filter by status
        if ($request->has('status') && $request->status !== 'all') {
            $query->byStatus($request->status);
        }

        // Search
        if ($request->has('search')) {
            $query->whereHas('user', function ($q) use ($request) {
                $q->where('name', 'like', "%{$request->search}%")
                  ->orWhere('email', 'like', "%{$request->search}%");
            })->orWhereHas('job', function ($q) use ($request) {
                $q->where('title', 'like', "%{$request->search}%")
                  ->orWhere('company', 'like', "%{$request->search}%");
            });
        }

        // Sort
        $sortBy = $request->get('sort_by', 'created_at');
        $sortOrder = $request->get('sort_order', 'desc');
        $query->orderBy($sortBy, $sortOrder);

        $applications = $query->paginate($request->get('per_page', 15));

        return response()->json([
            'success' => true,
            'data' => $applications,
        ]);
    }

    /**
     * Store a newly created application
     */
    public function store(Request $request)
    {
        // Decode JSON strings from FormData
        $data = $request->all();
        if (isset($data['experience']) && is_string($data['experience'])) {
            $data['experience'] = json_decode($data['experience'], true);
        }
        if (isset($data['education']) && is_string($data['education'])) {
            $data['education'] = json_decode($data['education'], true);
        }
        if (isset($data['skills']) && is_string($data['skills'])) {
            $data['skills'] = json_decode($data['skills'], true);
        }

        $validator = Validator::make($data, [
            'job_id' => 'required|exists:job_postings,id',
            'cover_letter' => 'required|string',
            'resume' => 'required|file|mimes:pdf,doc,docx|max:5120', // 5MB max
            'portfolio_url' => 'nullable|url|max:500',
            'experience' => 'nullable|array',
            'education' => 'nullable|array',
            'skills' => 'nullable|array',
            'availability' => 'nullable|string|max:100',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation errors',
                'errors' => $validator->errors(),
            ], 422);
        }

        $job = Job::findOrFail($request->job_id);

        // Check if job is active
        if ($job->status !== 'active' || $job->isExpired()) {
            return response()->json([
                'success' => false,
                'message' => 'This job posting is no longer accepting applications',
            ], 400);
        }

        // Check if already applied
        $existing = Application::where('user_id', $request->user()->id)
            ->where('job_id', $job->id)
            ->first();

        if ($existing) {
            return response()->json([
                'success' => false,
                'message' => 'You have already applied for this job',
            ], 409);
        }

        // Upload resume
        try {
            $resumePath = $request->file('resume')->store('resumes', 'public');

            $application = Application::create([
                'user_id' => $request->user()->id,
                'job_id' => $job->id,
                'cover_letter' => $data['cover_letter'],
                'resume_path' => $resumePath,
                'portfolio_url' => $data['portfolio_url'] ?? null,
                'experience' => $data['experience'] ?? [],
                'education' => $data['education'] ?? [],
                'skills' => $data['skills'] ?? [],
                'availability' => $data['availability'] ?? null,
                'status' => 'pending',
            ]);

            // Update job applications count
            $job->increment('applications_count');

            return response()->json([
                'success' => true,
                'message' => 'Application submitted successfully',
                'data' => $application->load(['job', 'user']),
            ], 201);
        } catch (\Exception $e) {
            // Delete uploaded file if application creation failed
            if (isset($resumePath)) {
                Storage::delete('public/' . $resumePath);
            }

            // Log the actual error for debugging
            \Log::error('Application creation failed: ' . $e->getMessage());

            // Return user-friendly error message
            return response()->json([
                'success' => false,
                'message' => 'Failed to submit your application. Please try again or contact support if the problem persists.',
            ], 500);
        }
    }

    /**
     * Display the specified application
     */
    public function show($id)
    {
        $application = Application::with(['user', 'job', 'reviewer'])->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $application,
        ]);
    }

    /**
     * Update application status
     */
    public function updateStatus(Request $request, $id)
    {
        $application = Application::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'status' => 'required|in:pending,reviewing,accepted,rejected',
            'notes' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation errors',
                'errors' => $validator->errors(),
            ], 422);
        }

        if ($request->status === 'accepted') {
            $application->accept($request->user()->id);
        } elseif ($request->status === 'rejected') {
            $application->reject($request->user()->id, $request->notes);
        } elseif ($request->status === 'reviewing') {
            $application->markAsReviewing();
        } else {
            $application->update(['status' => $request->status]);
        }

        if ($request->has('notes') && $request->status !== 'rejected') {
            $application->update(['notes' => $request->notes]);
        }

        return response()->json([
            'success' => true,
            'message' => 'Application status updated successfully',
            'data' => $application->fresh(['user', 'job', 'reviewer']),
        ]);
    }

    /**
     * Download resume
     */
    public function downloadResume($id)
    {
        $application = Application::findOrFail($id);

        if (!Storage::disk('public')->exists($application->resume_path)) {
            return response()->json([
                'success' => false,
                'message' => 'Resume file not found',
            ], 404);
        }

        return Storage::disk('public')->download($application->resume_path);
    }

    /**
     * Get application statistics
     */
    public function stats()
    {
        $stats = [
            'total' => Application::count(),
            'pending' => Application::where('status', 'pending')->count(),
            'reviewing' => Application::where('status', 'reviewing')->count(),
            'accepted' => Application::where('status', 'accepted')->count(),
            'rejected' => Application::where('status', 'rejected')->count(),
        ];

        return response()->json([
            'success' => true,
            'data' => $stats,
        ]);
    }
}
