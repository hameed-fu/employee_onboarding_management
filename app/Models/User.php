<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Fortify\TwoFactorAuthenticatable;
use Spatie\Permission\Traits\HasRoles;

class User extends Authenticatable
{
    use HasFactory, Notifiable, TwoFactorAuthenticatable, HasRoles;

    protected $fillable = ['name', 'email', 'password', 'is_active', 'employee_id'];

    protected $hidden = ['password', 'two_factor_secret', 'two_factor_recovery_codes', 'remember_token'];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'two_factor_confirmed_at' => 'datetime',
            'is_active' => 'boolean',
        ];
    }

    protected static function boot(): void
    {
        parent::boot();

        static::created(function (User $user) {
            if (empty($user->employee_id)) {
                $user->employee_id = static::generateEmployeeId($user);
                $user->saveQuietly();
            }
        });
    }

    public static function generateEmployeeId(self $user): string
    {
        $prefix = match (true) {
            $user->hasRole('Admin') => 'SGA',
            $user->hasRole('HR Admin') => 'SGH',
            default => 'SGE',
        };

        $last = self::where('employee_id', 'like', "{$prefix}%")
            ->orderBy('employee_id', 'desc')
            ->value('employee_id');

        $next = $last ? (int) substr($last, 3) + 1 : 1;

        return $prefix . str_pad((string) $next, 3, '0', STR_PAD_LEFT);
    }

    public function onboarding(): HasOne
    {
        return $this->hasOne(Onboarding::class);
    }

    public function onboardings(): HasMany
    {
        return $this->hasMany(Onboarding::class);
    }

    public function isHrAdmin(): bool
    {
        return $this->hasRole('HR Admin');
    }

    public function isEmployee(): bool
    {
        return $this->hasRole('Employee') || $this->hasRole('New Employee');
    }
}