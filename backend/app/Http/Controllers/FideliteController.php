<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Support\Facades\Auth;

class FideliteController extends Controller
{
    // Consulter les points de fidélité du client connecté
    public function index()
    {
        $client = User::findOrFail(Auth::id());

        return response()->json([
            'points_fidelite' => $client->points_fidelite ?? 0
        ]);
    }
}
