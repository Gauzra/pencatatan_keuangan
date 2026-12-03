<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Account extends Model
{
    protected $fillable = ['code', 'name', 'type', 'normal_balance', 'is_contra', 'classification', 'is_system'];

    protected function casts(): array
    {
        return ['is_contra' => 'boolean', 'is_system' => 'boolean'];
    }

    public function journalEntries(): HasMany
    {
        return $this->hasMany(JournalEntry::class);
    }
}
