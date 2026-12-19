<?php

namespace App\Http\Controllers;

use App\Models\Voiture;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class VoitureController extends Controller
{
    public function index(Request $request)
    {
        $request->validate([
            'date_debut' => 'nullable|date',
            'date_fin'   => 'nullable|date|after:date_debut',
            'categorie'  => 'nullable|in:Ville,Mariage,Montagne,VIP',
            'prix_max'   => 'nullable|numeric|min:0',
        ]);

        $query = Voiture::with('images')
            ->whereNotIn('StatutVoiture', ['En_Maintenance', 'Indisponible']);

        if ($request->filled('categorie')) {
            $query->where('CategorieVoiture', $request->categorie);
        }
        if ($request->filled('prix_max')) {
            $query->where('prixParJour', '<=', $request->prix_max);
        }

        // Disponibilité : on exclut les voitures déjà réservées sur la période
        if ($request->filled('date_debut') && $request->filled('date_fin')) {
            $debut = $request->date_debut;
            $fin   = $request->date_fin;

            $query->whereNotExists(function ($q) use ($debut, $fin) {
                $q->select(DB::raw(1))
                  ->from('reservation')
                  ->whereColumn('reservation.id_voiture', 'voiture.id')
                  ->where('reservation.statutReservation', 'Confirmee')
                  ->where('reservation.dateDebut', '<', $fin)
                  ->where('reservation.dateFin', '>', $debut);
            });
        }

        return response()->json($query->get());
    }

    public function show($id)
    {
        return response()->json(Voiture::with('images')->findOrFail($id));
    }
}