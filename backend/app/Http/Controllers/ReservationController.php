<?php

namespace App\Http\Controllers;

use App\Models\Reservation;
use App\Models\User;
use App\Models\Voiture;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class ReservationController extends Controller
{
    public function store(Request $request)
    {
        $clientConnecte = Auth::guard('sanctum')->user();

        $rules = [
            'id_voiture' => 'required|integer',
            'dateDebut' => 'required|date|after_or_equal:today',
            'dateFin' => 'required|date|after:dateDebut',
            'villeLivraison' => 'required|string|max:100',
            'adresseLivraison' => 'required|string|max:255',
            'services' => 'sometimes|array',
            'services.*.id' => 'required|integer|exists:service_supplementaire,id',
            'services.*.quantite' => 'sometimes|integer|min:1|max:20',
        ];

        if (!$clientConnecte) {
            $rules['nom'] = 'required|string|max:50';
            $rules['prenom'] = 'required|string|max:50';
            $rules['email'] = 'required|email|max:100';
            $rules['telephone'] = 'required|string|max:20';
        }

        $validated = $request->validate($rules);

        if ($clientConnecte && $clientConnecte->role !== 'client') {
            return response()->json([
                'message' => 'Seuls les clients peuvent effectuer une réservation avec leur compte.',
            ], 403);
        }

        $voiture = Voiture::find($validated['id_voiture']);

        if (!$voiture) {
            return response()->json([
                'message' => 'Voiture introuvable.',
            ], 404);
        }

        $indisponible = Reservation::where('id_voiture', $voiture->id)
            ->whereIn('statutReservation', ['En_Attente', 'Confirmee'])
            ->where('dateDebut', '<', $validated['dateFin'])
            ->where('dateFin', '>', $validated['dateDebut'])
            ->exists();

        if ($indisponible) {
            return response()->json([
                'message' => 'Cette voiture est déjà réservée pour ces dates.',
            ], 409);
        }

        $nombreJours = Carbon::parse($validated['dateDebut'])
            ->diffInDays(Carbon::parse($validated['dateFin']));

        $montantInitial = round(
            $nombreJours * (float) $voiture->prixParJour,
            2
        );

        $services = collect($validated['services'] ?? []);

        $servicesTarifes = $services->isEmpty()
            ? collect()
            : DB::table('service_supplementaire')
                ->whereIn('id', $services->pluck('id'))
                ->get()
                ->keyBy('id');

        $montantServices = round(
            $services->sum(function ($service) use ($servicesTarifes) {
                return (float) ($servicesTarifes[$service['id']]->prix ?? 0)
                    * (int) ($service['quantite'] ?? 1);
            }),
            2
        );

        $montantInitial += $montantServices;
        $tauxReduction = $clientConnecte ? 0.05 : 0;

        $montantReduction = round(
            $montantInitial * $tauxReduction,
            2
        );

        $montantTotal = round(
            $montantInitial - $montantReduction,
            2
        );

        $acompteAPayer = round($montantTotal * 0.50, 2);

        if (!$clientConnecte) {
            $clientExistant = User::where('email', $validated['email'])->first();

            if ($clientExistant && $clientExistant->role !== 'visiteur') {
                return response()->json([
                    'message' => 'Cette adresse email possède déjà un compte. Veuillez vous connecter.',
                ], 409);
            }
        }

        $reservation = DB::transaction(function () use (
            $validated,
            $clientConnecte,
            $montantTotal,
            $services,
            $servicesTarifes
        ) {
            if ($clientConnecte) {
                $client = $clientConnecte;
            } else {
                $client = User::where('email', $validated['email'])->first();

                if (!$client) {
                    $client = User::create([
                        'nom' => $validated['nom'],
                        'prenom' => $validated['prenom'],
                        'email' => $validated['email'],
                        'telephone' => $validated['telephone'],
                        'role' => 'visiteur',
                        'statut_compte' => 'En_Attente',
                    ]);
                } else {
                    $client->update([
                        'nom' => $validated['nom'],
                        'prenom' => $validated['prenom'],
                        'telephone' => $validated['telephone'],
                    ]);
                }
            }

            $reservation = Reservation::create([
                'id_client' => $client->id,
                'id_voiture' => $validated['id_voiture'],
                'dateDebut' => $validated['dateDebut'],
                'dateFin' => $validated['dateFin'],
                'montantTotal' => $montantTotal,
                'statutReservation' => 'En_Attente',
                'montantAcompte' => 0,
                'montantRestant' => $montantTotal,
                'codeSerie' => strtoupper(Str::random(10)),
                'villeLivraison' => $validated['villeLivraison'],
                'adresseLivraison' => $validated['adresseLivraison'],
                'dateLivraison' => $validated['dateDebut'],
            ]);

            foreach ($services as $service) {
                $prix = (float) $servicesTarifes[$service['id']]->prix;

                DB::table('reservation_service')->insert([
                    'id_reservation' => $reservation->id,
                    'id_service_sup' => $service['id'],
                    'quantite' => $service['quantite'] ?? 1,
                    'prixUnitaire' => $prix,
                ]);
            }

            return $reservation;
        });

        return response()->json([
            'message' => 'Demande de réservation enregistrée. Veuillez payer votre acompte de 50 %.',
            'reservation' => $reservation,
            'montantInitial' => $montantInitial,
            'tauxReduction' => $tauxReduction * 100,
            'montantReduction' => $montantReduction,
            'montantFinal' => $montantTotal,
            'acompteAPayer' => $acompteAPayer,
        ], 201);
    }

    public function servicesDisponibles()
    {
        $services = DB::table('service_supplementaire')
            ->select('id', 'nom', 'description', 'prix')
            ->orderBy('nom')
            ->get();

        return response()->json($services);
    }

    public function index()
    {
        $client = Auth::guard('sanctum')->user();

        if (!$client || $client->role !== 'client') {
            return response()->json([
                'message' => 'Accès réservé aux clients.',
            ], 403);
        }

        $reservations = Reservation::with([
            'voiture',
            'paiements',
            'services',
        ])
            ->where('id_client', $client->id)
            ->orderByDesc('id')
            ->get();

        return response()->json([
            'message' => 'Liste de vos réservations.',
            'reservations' => $reservations,
        ]);
    }

    public function adminIndex()
    {
        $reservations = Reservation::with([
            'client',
            'voiture',
            'paiements',
            'services',
            'traitePar:id,nom,prenom,role',
        ])
            ->orderByDesc('id')
            ->get();

        return response()->json([
            'message' => 'Liste de toutes les réservations.',
            'reservations' => $reservations,
        ]);
    }

    public function updateAdmin(Request $request, $id)
    {
        $validated = $request->validate([
            'id_voiture' => 'sometimes|required|integer|exists:voiture,id',
            'dateDebut' => 'sometimes|required|date',
            'dateFin' => 'sometimes|required|date',
            'villeLivraison' => 'sometimes|required|string|max:100',
            'adresseLivraison' => 'sometimes|required|string|max:255',
        ]);

        if (empty($validated)) {
            return response()->json([
                'message' => 'Aucune modification fournie.',
            ], 422);
        }

        return DB::transaction(function () use ($id, $validated) {
            $reservation = Reservation::whereKey($id)
                ->lockForUpdate()
                ->first();

            if (!$reservation) {
                return response()->json([
                    'message' => 'Réservation introuvable.',
                ], 404);
            }

            if ($reservation->statutReservation !== 'En_Attente') {
                return response()->json([
                    'message' => 'Seules les réservations en attente peuvent être modifiées.',
                ], 409);
            }

            $idVoiture = $validated['id_voiture'] ?? $reservation->id_voiture;
            $dateDebut = $validated['dateDebut'] ?? $reservation->dateDebut;
            $dateFin = $validated['dateFin'] ?? $reservation->dateFin;

            if (
                Carbon::parse($dateFin)
                    ->lessThanOrEqualTo(Carbon::parse($dateDebut))
            ) {
                return response()->json([
                    'message' => 'La date de fin doit être après la date de début.',
                ], 422);
            }

            $conflit = Reservation::where('id_voiture', $idVoiture)
                ->where('id', '!=', $reservation->id)
                ->whereIn('statutReservation', ['En_Attente', 'Confirmee'])
                ->where('dateDebut', '<', $dateFin)
                ->where('dateFin', '>', $dateDebut)
                ->exists();

            if ($conflit) {
                return response()->json([
                    'message' => 'Cette voiture est déjà réservée pour ces dates.',
                ], 409);
            }

            $voiture = Voiture::find($idVoiture);

            if (!$voiture) {
                return response()->json([
                    'message' => 'Voiture introuvable.',
                ], 404);
            }

            $nombreJours = Carbon::parse($dateDebut)
                ->diffInDays(Carbon::parse($dateFin));

            $montantServices = DB::table('reservation_service')
                ->where('id_reservation', $reservation->id)
                ->selectRaw(
                    'COALESCE(SUM(quantite * prixUnitaire), 0) as total'
                )
                ->value('total');

            $montantAvantReduction =
                ($nombreJours * (float) $voiture->prixParJour)
                + (float) $montantServices;

            $tauxReduction = $reservation->client?->role === 'client'
                ? 0.05
                : 0;

            $montantTotal = round(
                $montantAvantReduction * (1 - $tauxReduction),
                2
            );

            if ($montantTotal < (float) $reservation->montantAcompte) {
                return response()->json([
                    'message' => 'Le nouveau total ne peut pas être inférieur à l’acompte déjà payé.',
                ], 422);
            }

            $acteur = Auth::guard('sanctum')->user();

            $reservation->update([
                'id_voiture' => $idVoiture,
                'dateDebut' => $dateDebut,
                'dateFin' => $dateFin,
                'villeLivraison' =>
                    $validated['villeLivraison'] ?? $reservation->villeLivraison,
                'adresseLivraison' =>
                    $validated['adresseLivraison'] ?? $reservation->adresseLivraison,
                'montantTotal' => $montantTotal,
                'montantRestant' => max(
                    0,
                    $montantTotal - (float) $reservation->montantAcompte
                ),
                'id_traite_par' => $acteur->id,
                'role_traite_par' => $acteur->role,
                'dateTraitement' => now(),
            ]);

            return response()->json([
                'message' => 'Réservation modifiée.',
                'reservation' => $reservation->fresh([
                    'client',
                    'voiture',
                    'traitePar',
                ]),
            ]);
        });
    }

    public function confirmerAdmin($id)
    {
        return DB::transaction(function () use ($id) {
            $reservation = Reservation::whereKey($id)
                ->lockForUpdate()
                ->first();

            if (!$reservation) {
                return response()->json([
                    'message' => 'Réservation introuvable.',
                ], 404);
            }

            if ($reservation->statutReservation !== 'En_Attente') {
                return response()->json([
                    'message' => 'Cette réservation a déjà été traitée.',
                ], 409);
            }

            $acteur = Auth::guard('sanctum')->user();

            $reservation->update([
                'statutReservation' => 'Confirmee',
                'id_traite_par' => $acteur->id,
                'role_traite_par' => $acteur->role,
                'dateTraitement' => now(),
            ]);

            return response()->json([
                'message' => 'Réservation confirmée.',
                'reservation' => $reservation->fresh(),
            ]);
        });
    }

    public function refuserAdmin($id)
    {
        return DB::transaction(function () use ($id) {
            $reservation = Reservation::whereKey($id)
                ->lockForUpdate()
                ->first();

            if (!$reservation) {
                return response()->json([
                    'message' => 'Réservation introuvable.',
                ], 404);
            }

            if ($reservation->statutReservation !== 'En_Attente') {
                return response()->json([
                    'message' => 'Cette réservation a déjà été traitée.',
                ], 409);
            }

            $acteur = Auth::guard('sanctum')->user();

            $reservation->update([
                'statutReservation' => 'Refusee',
                'id_traite_par' => $acteur->id,
                'role_traite_par' => $acteur->role,
                'dateTraitement' => now(),
            ]);

            return response()->json([
                'message' => 'Réservation refusée.',
                'reservation' => $reservation->fresh(),
            ]);
        });
    }
}