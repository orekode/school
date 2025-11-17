<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Message extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'name',
        'email',
        'phone',
        'subject',
        'message',
        'is_read',
        'reply',
        'replied_at',
        'replied_by',
    ];

    protected $casts = [
        'is_read' => 'boolean',
        'replied_at' => 'datetime',
    ];

    // Relationships
    public function replier()
    {
        return $this->belongsTo(User::class, 'replied_by');
    }

    // Scopes
    public function scopeUnread($query)
    {
        return $query->where('is_read', false);
    }

    public function scopeRead($query)
    {
        return $query->where('is_read', true);
    }

    public function scopeReplied($query)
    {
        return $query->whereNotNull('reply');
    }

    public function scopeUnreplied($query)
    {
        return $query->whereNull('reply');
    }

    // Methods
    public function markAsRead()
    {
        if (!$this->is_read) {
            $this->is_read = true;
            $this->save();
        }
    }

    public function markAsUnread()
    {
        if ($this->is_read) {
            $this->is_read = false;
            $this->save();
        }
    }

    public function addReply($reply, $userId)
    {
        $this->reply = $reply;
        $this->replied_at = now();
        $this->replied_by = $userId;
        $this->is_read = true;
        $this->save();
    }
}
