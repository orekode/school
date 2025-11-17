<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Tutorial;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

class TutorialController extends Controller
{
    /**
     * Display a listing of tutorials
     */
    public function index(Request $request)
    {
        $query = Tutorial::query()->with(['creator', 'category']);

        // Search
        if ($request->has('search')) {
            $query->search($request->search);
        }

        // Filter by category_id (new relationship-based filtering)
        if ($request->has('category_id') && $request->category_id !== 'all') {
            $query->where('category_id', $request->category_id);
        }

        // Filter by category (old string-based category - keep for backward compatibility)
        if ($request->has('category') && $request->category !== 'all') {
            $query->byCategory($request->category);
        }

        // Filter by level
        if ($request->has('level') && $request->level !== 'all') {
            $query->byLevel($request->level);
        }

        // Filter by status
        if ($request->has('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        } else {
            // Public endpoint - only show published
            if (!$request->user() || !$request->user()->isAdmin()) {
                $query->published();
            }
        }

        // Sort
        $sortBy = $request->get('sort_by', 'created_at');
        $sortOrder = $request->get('sort_order', 'desc');
        $query->orderBy($sortBy, $sortOrder);

        $tutorials = $query->paginate($request->get('per_page', 15));

        return response()->json([
            'success' => true,
            'data' => $tutorials,
        ]);
    }

    /**
     * Store a newly created tutorial
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'category_id' => 'nullable|exists:categories,id',
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'instructor' => 'required|string|max:255',
            'category' => 'required|string|max:100',
            'price' => 'required|numeric|min:0',
            'original_price' => 'nullable|numeric|min:0|gt:price',
            'duration' => 'required|string|max:100',
            'level' => 'required|in:beginner,intermediate,advanced',
            'total_lessons' => 'required|integer|min:1',
            'image' => 'nullable|image|mimes:jpeg,png,jpg,gif,webp|max:2048',
            'video' => 'nullable|file|mimes:mp4,mov,avi,wmv|max:51200',
            'image_url' => 'nullable|string|max:500',
            'video_url' => 'nullable|string|max:500',
            'curriculum' => 'nullable|array',
            'requirements' => 'nullable|array',
            'learning_outcomes' => 'nullable|array',
            'features' => 'nullable|array',
            'status' => 'required|in:draft,published,archived',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation errors',
                'errors' => $validator->errors(),
            ], 422);
        }

        $data = $validator->validated();

        // Handle image upload
        if ($request->hasFile('image')) {
            $image = $request->file('image');
            $imageName = time() . '_' . Str::random(10) . '.' . $image->getClientOriginalExtension();
            $image->storeAs('public/tutorials', $imageName);
            $data['image_url'] = '/storage/tutorials/' . $imageName;
        }

        // Handle video upload
        if ($request->hasFile('video')) {
            $video = $request->file('video');
            $videoName = time() . '_' . Str::random(10) . '.' . $video->getClientOriginalExtension();
            $video->storeAs('public/tutorials/videos', $videoName);
            $data['video_url'] = '/storage/tutorials/videos/' . $videoName;
        }

        $tutorial = Tutorial::create(array_merge(
            $data,
            [
                'created_by' => $request->user()->id,
                'published_at' => $request->status === 'published' ? now() : null,
            ]
        ));

        return response()->json([
            'success' => true,
            'message' => 'Tutorial created successfully',
            'data' => $tutorial,
        ], 201);
    }

    /**
     * Display the specified tutorial
     */
    public function show($id)
    {
        $tutorial = Tutorial::with(['creator', 'enrollments'])->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $tutorial,
        ]);
    }

    /**
     * Update the specified tutorial
     */
    public function update(Request $request, $id)
    {
        $tutorial = Tutorial::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'title' => 'sometimes|string|max:255',
            'description' => 'sometimes|string',
            'instructor' => 'sometimes|string|max:255',
            'category' => 'sometimes|string|max:100',
            'category_id' => 'nullable|exists:categories,id',
            'price' => 'sometimes|numeric|min:0',
            'original_price' => 'nullable|numeric|min:0',
            'duration' => 'sometimes|string|max:100',
            'level' => 'sometimes|in:beginner,intermediate,advanced',
            'total_lessons' => 'sometimes|integer|min:1',
            'image' => 'nullable|image|mimes:jpeg,png,jpg,gif,webp|max:2048',
            'video' => 'nullable|file|mimes:mp4,mov,avi,wmv|max:51200',
            'image_url' => 'nullable|string|max:500',
            'video_url' => 'nullable|string|max:500',
            'curriculum' => 'nullable|array',
            'requirements' => 'nullable|array',
            'learning_outcomes' => 'nullable|array',
            'features' => 'nullable|array',
            'status' => 'sometimes|in:draft,published,archived',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation errors',
                'errors' => $validator->errors(),
            ], 422);
        }

        $data = $validator->validated();

        // Handle image upload
        if ($request->hasFile('image')) {
            $image = $request->file('image');
            $imageName = time() . '_' . Str::random(10) . '.' . $image->getClientOriginalExtension();
            $image->storeAs('public/tutorials', $imageName);
            $data['image_url'] = '/storage/tutorials/' . $imageName;
        }

        // Handle video upload
        if ($request->hasFile('video')) {
            $video = $request->file('video');
            $videoName = time() . '_' . Str::random(10) . '.' . $video->getClientOriginalExtension();
            $video->storeAs('public/tutorials/videos', $videoName);
            $data['video_url'] = '/storage/tutorials/videos/' . $videoName;
        }

        // Set published_at when publishing
        if (isset($data['status']) && $data['status'] === 'published' && !$tutorial->published_at) {
            $data['published_at'] = now();
        }

        $tutorial->update($data);

        return response()->json([
            'success' => true,
            'message' => 'Tutorial updated successfully',
            'data' => $tutorial->fresh(),
        ]);
    }

    /**
     * Remove the specified tutorial
     */
    public function destroy($id)
    {
        $tutorial = Tutorial::findOrFail($id);
        $tutorial->delete();

        return response()->json([
            'success' => true,
            'message' => 'Tutorial deleted successfully',
        ]);
    }

    /**
     * Get tutorial statistics
     */
    public function stats()
    {
        $stats = [
            'total' => Tutorial::count(),
            'published' => Tutorial::where('status', 'published')->count(),
            'draft' => Tutorial::where('status', 'draft')->count(),
            'archived' => Tutorial::where('status', 'archived')->count(),
            'total_enrollments' => Tutorial::sum('enrollments_count'),
            'average_rating' => round(Tutorial::where('rating', '>', 0)->avg('rating'), 2),
        ];

        return response()->json([
            'success' => true,
            'data' => $stats,
        ]);
    }
}
