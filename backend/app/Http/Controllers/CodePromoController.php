<?php

namespace App\Http\Controllers;

use App\Models\CodePromo;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class CodePromoController extends Controller
{
    // Consulter les codes promo actifs
    public function index()
    {
        return response()->json(
            CodePromo::where('actif', true)
                ->where('dateExpiration', '>=', now()->toDateString())
                ->get()
        );
    }

    // Créer un code promo (admin)
    public function store(Request $request)
    {
        $request->validate([
            'codePromo' => 'required|string|max:50|unique:code_promo,codePromo',
            'reduction' => 'required|numeric|gt:0|lte:100',
            'dateExpiration' => 'required|date|after:today',
        ]);

        $code = CodePromo::create([
            'codePromo' => $request->codePromo,
            'reduction' => $request->reduction,
            'dateExpiration' => $request->dateExpiration,
            'actif' => true,
            'id_admin' => Auth::id(),
        ]);

        return response()->json([
            'message' => 'Code promo créé avec succès.',
            'code' => $code
        ], 201);
    }

    // Désactiver un code promo (admin)
    public function destroy($codePromo)
    {
        $code = CodePromo::findOrFail($codePromo);
        $code->update(['actif' => false]);

        return response()->json([
            'message' => 'Code promo désactivé.'
        ]);
    }
}