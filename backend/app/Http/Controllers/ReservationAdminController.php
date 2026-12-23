<?php

namespace App\Http\Controllers;

use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\QueryException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class ReservationAdminController extends Controller
{
    // Liste des réservations avec le client et la voiture
    public function index()
    {
        $liste = DB::table('reservation')
            ->join('utilisateur', 'utilisateur.id', '=', 'reservation.id_client')
            ->join('voiture', 'voiture.id', '=', 'reservation.id_voiture')
            ->select(
                'reservation.*',
                'utilisateur.nom', 'utilisateur.prenom', 'utilisateur.telephone',
                'voiture.marque', 'voiture.modele'
            )
            ->orderByDesc('reservation.id')
            ->get();

        return response()->json($liste);
    }

    // Ajout d'une réservation (ex : reçue par WhatsApp)
    public function store(Request $request)
    {
        $d = $request->validate([
            'nom'        => 'required|string|max:50',
            'prenom'     => 'required|string|max:50',
            'telephone'  => 'required|string|max:20',
            'email'      => 'nullable|email|max:100',
            'id_voiture' => 'required|integer|exists:voiture,id',
            'date_debut' => 'required|date',
            'date_fin'   => 'required|date|after:date_debut',
        ]);

        $voiture = DB::table('voiture')->where('id', $d['id_voiture'])->first();

        $occupee = in_array($voiture->StatutVoiture, ['En_Maintenance', 'Indisponible'])
            || DB::table('reservation')
                ->where('id_voiture', $voiture->id)
                ->where('statutReservation', 'Confirmee')
                ->where('dateDebut', '<', $d['date_fin'])
                ->where('dateFin', '>', $d['date_debut'])
                ->exists();

        if ($occupee) {
            return response()->json(['code' => 'indisponible', 'message' => 'Voiture indisponible'], 422);
        }

        // Le montant est toujours calculé ici, jamais reçu du navigateur
        $jours = (int) abs(Carbon::parse($d['date_debut'])->diffInDays(Carbon::parse($d['date_fin'])));
        $total = $jours * $voiture->prixParJour;

        // Client : un "visiteur" sans mot de passe. La table exige un e-mail unique,
        // donc s'il n'est pas donné on en fabrique un à partir du téléphone.
        $email = $d['email'] ?? (preg_replace('/\D/', '', $d['telephone']) . '@whatsapp.auracar.ma');
        $client = User::where('email', $email)->first() ?? User::create([
            'nom' => $d['nom'], 'prenom' => $d['prenom'], 'email' => $email,
            'telephone' => $d['telephone'], 'role' => 'visiteur', 'statut_compte' => 'Actif',
        ]);

        $id = DB::table('reservation')->insertGetId([
            'id_client'         => $client->id,
            'id_traite_par'     => $request->user()->id,
            'id_voiture'        => $voiture->id,
            'dateDebut'         => $d['date_debut'],
            'dateFin'           => $d['date_fin'],
            'montantTotal'      => $total,
            'statutReservation' => 'Confirmee',          // ajoutée par l'admin : déjà validée
            'montantAcompte'    => 0,
            'montantRestant'    => $total,
            // Colonnes obligatoires ajoutées par le module réservation (non saisies ici)
            'villeLivraison'    => '',
            'adresseLivraison'  => '',
            'dateLivraison'     => $d['date_debut'],
            'codeSerie'         => 'AC-' . strtoupper(Str::random(8)),
        ]);

        return response()->json(['id' => $id, 'montantTotal' => $total], 201);
    }

    // Suppression : refusée si la réservation est liée à un paiement, une livraison...
    public function destroy($id)
    {
        try {
            $n = DB::table('reservation')->where('id', $id)->delete();
        } catch (QueryException $e) {
            return response()->json(['code' => 'liee', 'message' => 'Réservation liée à d’autres données'], 409);
        }

        return $n
            ? response()->json(['message' => 'Supprimée'])
            : response()->json(['message' => 'Introuvable'], 404);
    }
}