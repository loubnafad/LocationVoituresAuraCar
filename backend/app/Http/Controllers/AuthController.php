<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $data = $request->validate([
            'nom'       => 'required|string|max:100',
            'prenom'    => 'required|string|max:100',
            'email'     => 'required|email|max:255',
            'telephone' => 'nullable|string|max:20',
            'password'  => 'required|string|min:8|confirmed',
        ]);

        $existing = User::where('email', $data['email'])->first();

        // Email déjà pris par un vrai compte → refus
        if ($existing && $existing->role !== 'visiteur') {
            return response()->json([
                'message' => 'Cet email est déjà utilisé',
                'errors'  => ['email' => ['Cet email est déjà utilisé']],
            ], 422);
        }

        $fields = [
            'nom'           => $data['nom'],
            'prenom'        => $data['prenom'],
            'telephone'     => $data['telephone'] ?? null,
            'mot_de_passe'  => Hash::make($data['password']),
            'role'          => 'client',   // jamais pris depuis la requête
            'statut_compte' => 'Actif',
        ];

        if ($existing) {
            // ancien visiteur (réservation invité) : on le transforme en client
            $existing->update($fields);
            $user = $existing;
        } else {
            $user = User::create($fields + ['email' => $data['email']]);
        }

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'token' => $token,
            'user'  => [
                'id'     => $user->id,
                'nom'    => $user->nom,
                'prenom' => $user->prenom,
                'role'   => $user->role,
            ],
        ], 201);
    }
    public function login(Request $request)
    {
        $data = $request->validate([
            'email'    => 'required|email',
            'password' => 'required|string',
        ]);

        $user = User::where('email', $data['email'])->first();

        // Un "visiteur" (réservation invité) n'a pas de mot de passe : il ne peut pas se connecter
        if (
            !$user || $user->mot_de_passe === null
            || !Hash::check($data['password'], $user->mot_de_passe)
        ) {
            return response()->json(['message' => 'Identifiants incorrects'], 401);
        }

        if ($user->role === 'visiteur') {
            return response()->json(['message' => 'Ce compte ne peut pas se connecter'], 403);
        }

        if ($user->statut_compte !== 'Actif') {
            return response()->json(['message' => 'Compte non actif : ' . $user->statut_compte], 403);
        }

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'token' => $token,
            'user'  => [
                'id'     => $user->id,
                'nom'    => $user->nom,
                'prenom' => $user->prenom,
                'role'   => $user->role,
            ],
        ]);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();
        return response()->json(['message' => 'Déconnecté']);
    }

    public function me(Request $request)
    {
        $u = $request->user();
        return response()->json([
            'id' => $u->id,
            'nom' => $u->nom,
            'prenom' => $u->prenom,
            'role' => $u->role,
        ]);
    }
}
