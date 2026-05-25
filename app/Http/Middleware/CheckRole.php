<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckRole
{
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user();

        if (!$user) {
            abort(403);
        }

        if ($user->hasRole('Admin')) {
            return $next($request);
        }

        foreach ($roles as $role) {
            if ($role === 'employee' && $user->isEmployee()) {
                return $next($request);
            }
            if ($role === 'hr' && $user->isHrAdmin()) {
                return $next($request);
            }
            if ($user->hasRole($role)) {
                return $next($request);
            }
        }

        abort(403);
    }
}
