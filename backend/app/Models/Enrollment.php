<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Enrollment extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'user_id',
        'tutorial_id',
        'current_education',
        'experience',
        'learning_goals',
        'price_paid',
        'payment_method',
        'transaction_id',
        'progress',
        'completed_lessons',
        'time_spent_minutes',
        'quiz_scores',
        'completed_lesson_ids',
        'status',
        'last_accessed_at',
        'completed_at',
    ];

    protected $casts = [
        'price_paid' => 'decimal:2',
        'quiz_scores' => 'array',
        'completed_lesson_ids' => 'array',
        'last_accessed_at' => 'datetime',
        'completed_at' => 'datetime',
    ];

    protected $appends = ['time_spent_formatted'];

    // Relationships
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function tutorial()
    {
        return $this->belongsTo(Tutorial::class);
    }

    // Accessors
    public function getTimeSpentFormattedAttribute()
    {
        $hours = floor($this->time_spent_minutes / 60);
        $minutes = $this->time_spent_minutes % 60;

        if ($hours > 0) {
            return "{$hours} hours" . ($minutes > 0 ? " {$minutes} min" : "");
        }
        return "{$minutes} min";
    }

    public function getAverageQuizScoreAttribute()
    {
        if (empty($this->quiz_scores)) {
            return 0;
        }

        $scores = collect($this->quiz_scores)->pluck('score');
        return $scores->average();
    }

    // Scopes
    public function scopeActive($query)
    {
        return $query->where('status', 'active');
    }

    public function scopeCompleted($query)
    {
        return $query->where('status', 'completed');
    }

    public function scopeByStatus($query, $status)
    {
        return $query->where('status', $status);
    }

    // Methods
    public function updateProgress()
    {
        if ($this->tutorial && $this->tutorial->total_lessons > 0) {
            $this->progress = round(($this->completed_lessons / $this->tutorial->total_lessons) * 100);

            // Auto-complete if 100%
            if ($this->progress >= 100 && $this->status === 'active') {
                $this->status = 'completed';
                $this->completed_at = now();
            }

            $this->save();
        }
    }

    public function markLessonComplete($lessonId)
    {
        $completedIds = $this->completed_lesson_ids ?? [];

        if (!in_array($lessonId, $completedIds)) {
            $completedIds[] = $lessonId;
            $this->completed_lesson_ids = $completedIds;
            $this->completed_lessons = count($completedIds);
            $this->last_accessed_at = now();
            $this->updateProgress();
        }
    }
}
