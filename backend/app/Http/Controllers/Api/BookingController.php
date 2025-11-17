<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Service;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

class BookingController extends Controller
{
    /**
     * Display a listing of bookings
     */
    public function index(Request $request)
    {
        $query = Booking::query()->with(['user', 'service']);

        // Filter by user
        if ($request->has('user_id')) {
            $query->where('user_id', $request->user_id);
        }

        // Filter by service
        if ($request->has('service_id')) {
            $query->where('service_id', $request->service_id);
        }

        // Filter by status
        if ($request->has('status') && $request->status !== 'all') {
            $query->byStatus($request->status);
        }

        // Filter by date range
        if ($request->has('date_from')) {
            $query->where('booking_date', '>=', $request->date_from);
        }
        if ($request->has('date_to')) {
            $query->where('booking_date', '<=', $request->date_to);
        }

        // Search
        if ($request->has('search')) {
            $query->whereHas('user', function ($q) use ($request) {
                $q->where('name', 'like', "%{$request->search}%")
                  ->orWhere('email', 'like', "%{$request->search}%");
            })->orWhereHas('service', function ($q) use ($request) {
                $q->where('title', 'like', "%{$request->search}%");
            });
        }

        // Sort
        $sortBy = $request->get('sort_by', 'booking_date');
        $sortOrder = $request->get('sort_order', 'desc');
        $query->orderBy($sortBy, $sortOrder);

        $bookings = $query->paginate($request->get('per_page', 15));

        return response()->json([
            'success' => true,
            'data' => $bookings,
        ]);
    }

    /**
     * Store a newly created booking
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'service_id' => 'required|exists:services,id',
            'booking_date' => 'required|date|after:now',
            'time_slot' => 'nullable|string|max:50',
            'requirements' => 'nullable|string',
            'urgency' => 'nullable|in:flexible,standard,priority,urgent',
            'payment_method' => 'nullable|string|max:50',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation errors',
                'errors' => $validator->errors(),
            ], 422);
        }

        $service = Service::findOrFail($request->service_id);

        // Check service availability
        if ($service->status !== 'available') {
            return response()->json([
                'success' => false,
                'message' => 'This service is currently not available',
            ], 400);
        }

        $booking = Booking::create([
            'user_id' => $request->user()->id,
            'service_id' => $service->id,
            'price_paid' => $service->price,
            'payment_method' => $request->payment_method ?? 'credit_card',
            'transaction_id' => 'TXN-' . strtoupper(Str::random(16)),
            'booking_date' => $request->booking_date,
            'time_slot' => $request->time_slot,
            'requirements' => $request->requirements,
            'urgency' => $request->urgency,
            'status' => 'scheduled',
        ]);

        // Update service booking count
        $service->increment('bookings_count');

        return response()->json([
            'success' => true,
            'message' => 'Booking created successfully',
            'data' => $booking->load(['service', 'user']),
        ], 201);
    }

    /**
     * Display the specified booking
     */
    public function show($id)
    {
        $booking = Booking::with(['user', 'service'])->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $booking,
        ]);
    }

    /**
     * Update the specified booking
     */
    public function update(Request $request, $id)
    {
        $booking = Booking::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'booking_date' => 'sometimes|date|after:now',
            'time_slot' => 'nullable|string|max:50',
            'requirements' => 'nullable|string',
            'notes' => 'nullable|string',
            'status' => 'sometimes|in:scheduled,completed,cancelled',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation errors',
                'errors' => $validator->errors(),
            ], 422);
        }

        $data = $validator->validated();

        // Set completed_at when marking as completed
        if (isset($data['status']) && $data['status'] === 'completed' && $booking->status !== 'completed') {
            $data['completed_at'] = now();
        }

        $booking->update($data);

        return response()->json([
            'success' => true,
            'message' => 'Booking updated successfully',
            'data' => $booking,
        ]);
    }

    /**
     * Cancel booking
     */
    public function cancel($id)
    {
        $booking = Booking::findOrFail($id);

        if ($booking->status === 'completed') {
            return response()->json([
                'success' => false,
                'message' => 'Cannot cancel a completed booking',
            ], 400);
        }

        if ($booking->status === 'cancelled') {
            return response()->json([
                'success' => false,
                'message' => 'Booking is already cancelled',
            ], 400);
        }

        $booking->update(['status' => 'cancelled']);

        // Decrement service booking count
        $booking->service->decrement('bookings_count');

        return response()->json([
            'success' => true,
            'message' => 'Booking cancelled successfully',
            'data' => $booking,
        ]);
    }

    /**
     * Complete booking
     */
    public function complete($id)
    {
        $booking = Booking::findOrFail($id);

        if ($booking->status === 'completed') {
            return response()->json([
                'success' => false,
                'message' => 'Booking is already completed',
            ], 400);
        }

        if ($booking->status === 'cancelled') {
            return response()->json([
                'success' => false,
                'message' => 'Cannot complete a cancelled booking',
            ], 400);
        }

        $booking->complete();

        return response()->json([
            'success' => true,
            'message' => 'Booking marked as completed',
            'data' => $booking,
        ]);
    }

    /**
     * Get booking statistics
     */
    public function stats()
    {
        $stats = [
            'total' => Booking::count(),
            'scheduled' => Booking::where('status', 'scheduled')->count(),
            'completed' => Booking::where('status', 'completed')->count(),
            'cancelled' => Booking::where('status', 'cancelled')->count(),
            'upcoming' => Booking::upcoming()->count(),
            'total_revenue' => Booking::sum('price_paid'),
        ];

        return response()->json([
            'success' => true,
            'data' => $stats,
        ]);
    }
}
