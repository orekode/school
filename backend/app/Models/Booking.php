<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Booking extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'user_id',
        'service_id',
        'price_paid',
        'payment_method',
        'transaction_id',
        'booking_date',
        'time_slot',
        'requirements',
        'urgency',
        'notes',
        'status',
        'completed_at',
    ];

    protected $casts = [
        'price_paid' => 'decimal:2',
        'booking_date' => 'datetime',
        'completed_at' => 'datetime',
    ];

    // Relationships
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function service()
    {
        return $this->belongsTo(Service::class);
    }

    // Scopes
    public function scopeScheduled($query)
    {
        return $query->where('status', 'scheduled');
    }

    public function scopeCompleted($query)
    {
        return $query->where('status', 'completed');
    }

    public function scopeUpcoming($query)
    {
        return $query->where('status', 'scheduled')
                    ->where('booking_date', '>', now());
    }

    public function scopePast($query)
    {
        return $query->where('booking_date', '<', now());
    }

    public function scopeByStatus($query, $status)
    {
        return $query->where('status', $status);
    }

    // Methods
    public function isPast()
    {
        return $this->booking_date->isPast();
    }

    public function isUpcoming()
    {
        return $this->booking_date->isFuture();
    }

    public function complete()
    {
        $this->status = 'completed';
        $this->completed_at = now();
        $this->save();
    }
}
