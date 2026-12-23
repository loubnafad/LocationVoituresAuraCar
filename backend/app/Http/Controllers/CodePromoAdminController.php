<?php

namespace App\Http\Controllers;

use Illuminate\Database\QueryException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class CodePromoAdminController extends Controller
{
    // Liste des codes, avec le client concerné et le nombre d'utilisations
    public function index()
    {
        $codes = DB::table('code_promo')
            ->leftJoin('utilisateur as c', 'c.id', '=', 'code_promo.id_client')
            ->select(
                'code_promo.codePromo', 'code_promo.reduction', 'code_promo.dateExpiration',
                'code_promo.actif', 'code_promo.id_client',
                'c.nom as client_nom', 'c.prenom as client_prenom',
                DB::raw('(SELECT COUNT(*) FROM reservation WHERE reservation.codePromo = code_promo.codePromo) AS utilisations')
            )
            ->orderByDesc('code_promo.dateExpiration')
            ->get();

        return response()->json($codes);
    }

    // Clients inscrits, pour réserver un code à une personne
    public function clients()
    {
        return response()->json(
            DB::table('utilisateur')->where('role', 'client')
                ->select('id', 'nom', 'prenom', 'email')->orderBy('nom')->get()
        );
    }

    // Création : si le code est vide, on en génère un
    public function store(Request $request)
    {
        $request->merge(['codePromo' => strtoupper(trim((string) $request->input('codePromo', '')))]);

        $d = $request->validate([
            'codePromo'      => ['nullable', 'alpha_dash', 'max:50', Rule::unique('code_promo', 'codePromo')],
            'reduction'      => 'required|numeric|gt:0|max:100',
            'dateExpiration' => 'required|date|after_or_equal:today',
            'id_client'      => ['nullable', Rule::exists('utilisateur', 'id')->where('role', 'client')],
        ]);

        $code = $d['codePromo'] ?: null;
        while (!$code || DB::table('code_promo')->where('codePromo', $code)->exists()) {
            $code = 'AURA-' . strtoupper(Str::random(6));
        }

        DB::table('code_promo')->insert([
            'codePromo'      => $code,
            'reduction'      => $d['reduction'],
            'dateExpiration' => $d['dateExpiration'],
            'actif'          => true,
            'id_admin'       => $request->user()->id,
            'id_client'      => $d['id_client'] ?? null,
        ]);

        return response()->json(['codePromo' => $code], 201);
    }

    // Activer / désactiver
    public function update(Request $request, $code)
    {
        $d = $request->validate(['actif' => 'required|boolean']);

        if (!DB::table('code_promo')->where('codePromo', $code)->exists()) {
            return response()->json(['message' => 'Introuvable'], 404);
        }

        DB::table('code_promo')->where('codePromo', $code)->update(['actif' => $d['actif']]);
        return response()->json(['message' => 'OK']);
    }

    // Suppression : refusée si le code a déjà servi dans une réservation
    public function destroy($code)
    {
        try {
            $n = DB::table('code_promo')->where('codePromo', $code)->delete();
        } catch (QueryException $e) {
            return response()->json(['code' => 'utilise', 'message' => 'Code déjà utilisé'], 409);
        }

        return $n
            ? response()->json(['message' => 'Supprimé'])
            : response()->json(['message' => 'Introuvable'], 404);
    }
}