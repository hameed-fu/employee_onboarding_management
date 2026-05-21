<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class RedirectAfterLogin
{
    public function handle(Request $request, Closure $next): Response
    {
        if ($request->user() && !$request->session()->has('redirected_after_login')) {
            $user = $request->user();

            if ($user->isEmployee()) {
                $request->session()->put('redirected_after_login', true);
                return redirect('/employee/onboarding');
            }
            if ($user->isHrAdmin() || $user->hasRole('Admin')) {
                $request->session()->put('redirected_after_login', true);
                return redirect('/dashboard');
            }
        }

        return $next($request);
    }
}