<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckPermission
{
    public function handle(Request $request, Closure $next, string $module, string $action): Response
    {
         
        if (!$request->user() || !$request->user()->can("{$module} {$action}")) {
            abort(403);
        }

        return $next($request);
    }
}