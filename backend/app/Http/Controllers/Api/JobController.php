<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Job;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

class JobController extends Controller
{
    /**
     * Display a listing of jobs
     */
    public function index(Request $request)
    {
        $query = Job::query()->with(['creator', 'category']);

        // Search
        if ($request->has('search')) {
            $query->search($request->search);
        }

        // Filter by category
        if ($request->has('category_id') && $request->category_id !== 'all') {
            $query->where('category_id', $request->category_id);
        }

        // Filter by type
        if ($request->has('type') && $request->type !== 'all') {
            $query->byType($request->type);
        }

        // Filter by status
        if ($request->has('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        } else {
            // Public endpoint - only show active non-expired
            if (!$request->user() || !$request->user()->isAdmin()) {
                $query->active();
            }
        }

        // Sort
        $sortBy = $request->get('sort_by', 'posted_at');
        $sortOrder = $request->get('sort_order', 'desc');
        $query->orderBy($sortBy, $sortOrder);

        $jobs = $query->paginate($request->get('per_page', 15));

        return response()->json([
            'success' => true,
            'data' => $jobs,
        ]);
    }

    /**
     * Store a newly created job
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'category_id' => 'nullable|exists:categories,id',
            'title' => 'required|string|max:255',
            'company' => 'required|string|max:255',
            'location' => 'required|string|max:255',
            'type' => 'required|in:full-time,part-time,contract,internship',
            'salary' => 'nullable|string|max:100',
            'description' => 'required|string',
            'company_logo' => 'nullable|image|mimes:jpeg,png,jpg,gif,webp|max:2048',
            'company_logo_url' => 'nullable|string|max:500',
            'requirements' => 'nullable|array',
            'responsibilities' => 'nullable|array',
            'benefits' => 'nullable|array',
            'status' => 'required|in:active,closed,draft',
            'expires_at' => 'nullable|date|after:today',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation errors',
                'errors' => $validator->errors(),
            ], 422);
        }

        $data = $validator->validated();

        // Handle company logo upload
        if ($request->hasFile('company_logo')) {
            $logo = $request->file('company_logo');
            $logoName = time() . '_' . Str::random(10) . '.' . $logo->getClientOriginalExtension();
            $logo->storeAs('public/jobs', $logoName);
            $data['company_logo_url'] = '/storage/jobs/' . $logoName;
        }

        $job = Job::create(array_merge(
            $data,
            [
                'created_by' => $request->user()->id,
                'posted_at' => $request->status === 'active' ? now() : null,
            ]
        ));

        return response()->json([
            'success' => true,
            'message' => 'Job created successfully',
            'data' => $job,
        ], 201);
    }

    /**
     * Display the specified job
     */
    public function show($id)
    {
        $job = Job::with(['creator', 'applications'])->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $job,
        ]);
    }

    /**
     * Update the specified job
     */
    public function update(Request $request, $id)
    {
        $job = Job::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'title' => 'sometimes|string|max:255',
            'company' => 'sometimes|string|max:255',
            'location' => 'sometimes|string|max:255',
            'type' => 'sometimes|in:full-time,part-time,contract,internship',
            'salary' => 'nullable|string|max:100',
            'description' => 'sometimes|string',
            'category_id' => 'nullable|exists:categories,id',
            'company_logo' => 'nullable|image|mimes:jpeg,png,jpg,gif,webp|max:2048',
            'company_logo_url' => 'nullable|string|max:500',
            'requirements' => 'nullable|array',
            'responsibilities' => 'nullable|array',
            'benefits' => 'nullable|array',
            'status' => 'sometimes|in:active,closed,draft',
            'expires_at' => 'nullable|date|after:today',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation errors',
                'errors' => $validator->errors(),
            ], 422);
        }

        $data = $validator->validated();

        // Handle company logo upload
        if ($request->hasFile('company_logo')) {
            $logo = $request->file('company_logo');
            $logoName = time() . '_' . Str::random(10) . '.' . $logo->getClientOriginalExtension();
            $logo->storeAs('public/jobs', $logoName);
            $data['company_logo_url'] = '/storage/jobs/' . $logoName;
        }

        // Set posted_at when activating
        if (isset($data['status']) && $data['status'] === 'active' && !$job->posted_at) {
            $data['posted_at'] = now();
        }

        $job->update($data);

        return response()->json([
            'success' => true,
            'message' => 'Job updated successfully',
            'data' => $job,
        ]);
    }

    /**
     * Remove the specified job
     */
    public function destroy($id)
    {
        $job = Job::findOrFail($id);
        $job->delete();

        return response()->json([
            'success' => true,
            'message' => 'Job deleted successfully',
        ]);
    }

    /**
     * Get job statistics
     */
    public function stats()
    {
        $stats = [
            'total' => Job::count(),
            'active' => Job::where('status', 'active')->count(),
            'closed' => Job::where('status', 'closed')->count(),
            'draft' => Job::where('status', 'draft')->count(),
            'total_applications' => Job::sum('applications_count'),
            'average_applications' => round(Job::avg('applications_count'), 1),
        ];

        return response()->json([
            'success' => true,
            'data' => $stats,
        ]);
    }
}
