<?php

namespace App\Http\Controllers;

use App\Models\Annulation;
use App\Models\Paiement;
use App\Models\Reservation;
use App\Models\Remboursement;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class AnnulationController extends Controller
{
    /**
     * Envoyer une demande d'annulation.
     */
    public function store(Request $request)
    {
        $clientConnecte = Auth::guard('sanctum')->user();

        $rules = [
            'id_reservation' => 'required|integer|exists:reservation,id',
            'motif' => 'nullable|string|max:1000',
        ];

        if (!$clientConnecte) {
            $rules['email'] = 'required|email|max:100';
            $rules['codeSerie'] = 'required|string|max:100';
        }

        $validated = $request->validate($rules);

        return DB::transaction(function () use ($validated, $clientConnecte) {
            $reservation = Reservation::whereKey($validated['id_reservation'])
                ->lockForUpdate()
                ->first();

            if (!$reservation) {
                return response()->json([
                    'message' => 'Réservation introuvable.',
                ], 404);
            }

            if ($clientConnecte) {
                if (
                    $clientConnecte->role !== 'client' ||
                    (int) $reservation->id_client !== (int) $clientConnecte->id
                ) {
                    return response()->json([
                        'message' => 'Vous n’êtes pas autorisé à annuler cette réservation.',
                    ], 403);
                }
            } else {
                $client = $reservation->client;

                if (
                    !$client ||
                    $client->role !== 'visiteur' ||
                    $client->email !== $validated['email'] ||
                    $reservation->codeSerie !== $validated['codeSerie']
                ) {
                    return response()->json([
                        'message' => 'Les informations de réservation sont invalides.',
                    ], 403);
                }
            }

            if (
                in_array(
                    $reservation->statutReservation,
                    ['Annulee', 'Refusee'],
                    true
                )
            ) {
                return response()->json([
                    'message' => 'Cette réservation ne peut pas être annulée.',
                ], 422);
            }

            // La table autorise une seule ligne d'annulation par réservation.
            // Une demande refusée est donc réinitialisée au lieu d'en créer une autre.
            $annulationExistante = Annulation::where(
                'id_reservation',
                $reservation->id
            )
                ->lockForUpdate()
                ->first();

            if (
                $annulationExistante &&
                $annulationExistante->statutAnnulation !== 'Refusee'
            ) {
                return response()->json([
                    'message' => 'Une demande d’annulation existe déjà pour cette réservation.',
                ], 409);
            }

            $donneesDemande = [
                'dateAnnulation' => now(),
                'motif' => $validated['motif'] ?? null,
                'montantRembourse' => 0,
                'statutAnnulation' => 'En_Attente',
                'id_demande_par' => $clientConnecte?->id ?? $reservation->id_client,
                'role_demande_par' => $clientConnecte?->role ?? 'visiteur',
                'id_traite_par' => null,
                'role_traite_par' => null,
                'dateTraitement' => null,
            ];

            if ($annulationExistante) {
                $annulationExistante->update($donneesDemande);
                $annulation = $annulationExistante->fresh();
            } else {
                $annulation = Annulation::create(array_merge(
                    [
                        'id_reservation' => $reservation->id,
                    ],
                    $donneesDemande
                ));
            }

            return response()->json([
                'message' => 'Votre demande d’annulation a été envoyée.',
                'annulation' => $annulation,
            ], 201);
        });
    }

    /**
     * Afficher les demandes d'annulation pour l'administration.
     */
    public function index()
    {
        $annulations = Annulation::with([
            'reservation.client',
            'reservation.voiture',
            'remboursement',
            'remboursement.traitePar:id,nom,prenom,role',
            'traitePar:id,nom,prenom,role',
        ])
            ->orderByDesc('id')
            ->get();

        return response()->json([
            'annulations' => $annulations,
        ]);
    }

    /**
     * Accepter une demande et calculer le remboursement.
     */
    public function accepter(Request $request, $id)
    {
        $validated = $request->validate([
            'tauxRemboursement' => 'required|integer|in:50,100',
        ]);

        return DB::transaction(function () use ($id, $validated) {
            $annulation = Annulation::whereKey($id)
                ->lockForUpdate()
                ->first();

            if (!$annulation) {
                return response()->json([
                    'message' => 'Demande d’annulation introuvable.',
                ], 404);
            }

            if ($annulation->statutAnnulation !== 'En_Attente') {
                return response()->json([
                    'message' => 'Cette demande a déjà été traitée.',
                ], 409);
            }

            $reservation = Reservation::whereKey($annulation->id_reservation)
                ->lockForUpdate()
                ->first();

            if (!$reservation) {
                return response()->json([
                    'message' => 'Réservation introuvable.',
                ], 404);
            }

            $paiementsAcceptes = Paiement::where(
                'id_reservation',
                $reservation->id
            )
                ->where('statutPaiement', 'Accepte')
                ->lockForUpdate()
                ->get();

            $montantPaye = round(
                (float) $paiementsAcceptes->sum('montant'),
                2
            );

            $montantRembourse = round(
                $montantPaye * (int) $validated['tauxRemboursement'] / 100,
                2
            );

            $acteur = Auth::guard('sanctum')->user();

            $annulation->update([
                'statutAnnulation' => 'Acceptee',
                'montantRembourse' => $montantRembourse,
                'id_traite_par' => $acteur?->id,
                'role_traite_par' => $acteur?->role,
                'dateTraitement' => now(),
            ]);

            $reservation->update([
                'statutReservation' => 'Annulee',
                'id_traite_par' => $acteur?->id,
                'role_traite_par' => $acteur?->role,
                'dateTraitement' => now(),
            ]);

            if ($montantRembourse > 0) {
                Remboursement::create([
                    'id_annulation' => $annulation->id,
                    'montant' => $montantRembourse,
                    'statutRemboursement' => 'En_Attente',
                ]);
            }

            return response()->json([
                'message' => 'La demande d’annulation a été acceptée.',
                'montantPaye' => $montantPaye,
                'tauxRemboursement' => (int) $validated['tauxRemboursement'],
                'montantRembourse' => $montantRembourse,
                'annulation' => $annulation->fresh(),
                'reservation' => $reservation->fresh(),
            ]);
        });
    }

    /**
     * Refuser une demande d'annulation.
     */
    public function refuser($id)
    {
        return DB::transaction(function () use ($id) {
            $annulation = Annulation::whereKey($id)
                ->lockForUpdate()
                ->first();

            if (!$annulation) {
                return response()->json([
                    'message' => 'Demande d’annulation introuvable.',
                ], 404);
            }

            if ($annulation->statutAnnulation !== 'En_Attente') {
                return response()->json([
                    'message' => 'Cette demande a déjà été traitée.',
                ], 409);
            }

            $acteur = Auth::guard('sanctum')->user();

            $annulation->update([
                'statutAnnulation' => 'Refusee',
                'montantRembourse' => 0,
                'id_traite_par' => $acteur?->id,
                'role_traite_par' => $acteur?->role,
                'dateTraitement' => now(),
            ]);

            return response()->json([
                'message' => 'La demande d’annulation a été refusée.',
                'annulation' => $annulation->fresh(),
            ]);
        });
    }
}