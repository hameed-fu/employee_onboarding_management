<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OnboardingFieldStatus extends Model
{
    protected $fillable = [
        'onboarding_id',
        'field',
        'status',
        'notes',
        'reupload',
        'verified_at',
    ];

    protected function casts(): array
    {
        return [
            'reupload' => 'boolean',
            'verified_at' => 'datetime',
        ];
    }

    public function onboarding(): BelongsTo
    {
        return $this->belongsTo(Onboarding::class);
    }
}
