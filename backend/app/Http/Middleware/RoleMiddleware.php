<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class RoleMiddleware
{
    // Usage dans les routes : ->middleware('role:admin') ou 'role:admin,co-admin'
    public function handle(Request $request, Closure $next, ...$roles)
    {
        $user = $request->user();

        if (!$user || !in_array($user->role, $roles)) {
            return response()->json(['message' => 'Accès interdit'], 403);
        }

        return $next($request);
    }
}
