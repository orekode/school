<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Application extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'user_id',
        'job_id',
        'cover_letter',
        'resume_path',
        'portfolio_url',
        'experience',
        'education',
        'skills',
        'availability',
        'notes',
        'status',
        'reviewed_at',
        'reviewed_by',
    ];

    protected $casts = [
        'experience' => 'array',
        'education' => 'array',
        'skills' => 'array',
        'reviewed_at' => 'datetime',
    ];

    // Relationships
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function job()
    {
        return $this->belongsTo(Job::class);
    }

    public function reviewer()
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }

    // Scopes
    public function scopePending($query)
    {
        return $query->where('status', 'pending');
    }

    public function scopeReviewing($query)
    {
        return $query->where('status', 'reviewing');
    }

    public function scopeAccepted($query)
    {
        return $query->where('status', 'accepted');
    }

    public function scopeRejected($query)
    {
        return $query->where('status', 'rejected');
    }

    public function scopeByStatus($query, $status)
    {
        return $query->where('status', $status);
    }

    // Methods
    public function accept($reviewerId)
    {
        $this->status = 'accepted';
        $this->reviewed_at = now();
        $this->reviewed_by = $reviewerId;
        $this->save();
    }

    public function reject($reviewerId, $notes = null)
    {
        $this->status = 'rejected';
        $this->reviewed_at = now();
        $this->reviewed_by = $reviewerId;
        if ($notes) {
            $this->notes = $notes;
        }
        $this->save();
    }

    public function markAsReviewing()
    {
        $this->status = 'reviewing';
        $this->save();
    }
}
