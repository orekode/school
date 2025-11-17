<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Message;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class MessageController extends Controller
{
    /**
     * Display a listing of messages
     */
    public function index(Request $request)
    {
        $query = Message::query()->with('replier');

        // Filter by read status
        if ($request->has('is_read')) {
            if ($request->is_read === 'true' || $request->is_read === '1') {
                $query->read();
            } elseif ($request->is_read === 'false' || $request->is_read === '0') {
                $query->unread();
            }
        }

        // Filter by replied status
        if ($request->has('replied')) {
            if ($request->replied === 'true' || $request->replied === '1') {
                $query->replied();
            } elseif ($request->replied === 'false' || $request->replied === '0') {
                $query->unreplied();
            }
        }

        // Search
        if ($request->has('search')) {
            $query->where(function ($q) use ($request) {
                $q->where('name', 'like', "%{$request->search}%")
                  ->orWhere('email', 'like', "%{$request->search}%")
                  ->orWhere('subject', 'like', "%{$request->search}%")
                  ->orWhere('message', 'like', "%{$request->search}%");
            });
        }

        // Sort
        $sortBy = $request->get('sort_by', 'created_at');
        $sortOrder = $request->get('sort_order', 'desc');
        $query->orderBy($sortBy, $sortOrder);

        $messages = $query->paginate($request->get('per_page', 15));

        return response()->json([
            'success' => true,
            'data' => $messages,
        ]);
    }

    /**
     * Store a newly created message (Contact form submission)
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'phone' => 'nullable|string|max:20',
            'subject' => 'required|string|max:255',
            'message' => 'required|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation errors',
                'errors' => $validator->errors(),
            ], 422);
        }

        $message = Message::create($validator->validated());

        return response()->json([
            'success' => true,
            'message' => 'Message sent successfully. We will get back to you soon.',
            'data' => $message,
        ], 201);
    }

    /**
     * Display the specified message
     */
    public function show($id)
    {
        $message = Message::with('replier')->findOrFail($id);

        // Mark as read when viewing
        $message->markAsRead();

        return response()->json([
            'success' => true,
            'data' => $message,
        ]);
    }

    /**
     * Reply to a message
     */
    public function reply(Request $request, $id)
    {
        $message = Message::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'reply' => 'required|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation errors',
                'errors' => $validator->errors(),
            ], 422);
        }

        $message->addReply($request->reply, $request->user()->id);

        return response()->json([
            'success' => true,
            'message' => 'Reply sent successfully',
            'data' => $message->fresh('replier'),
        ]);
    }

    /**
     * Mark message as read/unread
     */
    public function toggleRead($id)
    {
        $message = Message::findOrFail($id);

        if ($message->is_read) {
            $message->markAsUnread();
            $status = 'unread';
        } else {
            $message->markAsRead();
            $status = 'read';
        }

        return response()->json([
            'success' => true,
            'message' => "Message marked as {$status}",
            'data' => $message,
        ]);
    }

    /**
     * Delete the specified message
     */
    public function destroy($id)
    {
        $message = Message::findOrFail($id);
        $message->delete();

        return response()->json([
            'success' => true,
            'message' => 'Message deleted successfully',
        ]);
    }

    /**
     * Get message statistics
     */
    public function stats()
    {
        $stats = [
            'total' => Message::count(),
            'unread' => Message::unread()->count(),
            'read' => Message::read()->count(),
            'replied' => Message::replied()->count(),
            'unreplied' => Message::unreplied()->count(),
        ];

        return response()->json([
            'success' => true,
            'data' => $stats,
        ]);
    }
}
