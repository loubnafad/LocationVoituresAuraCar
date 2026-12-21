<?php

namespace App\Http\Controllers;
use Illuminate\Support\Facades\DB;
use App\Models\User;
use App\Models\Notification;
use App\Models\Livraison;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class LivraisonController extends Controller
{
    // L'agent consulte toutes les livraisons
public function indexAgent()
{
    return response()->json(Livraison::all());
}
// L'agent consulte la liste des convoyeurs
public function listeConvoyeurs()
{
    $convoyeurs = User::where('role', 'convoyeur')
        ->select('id', 'nom', 'prenom', 'email', 'telephone')
        ->get();

    return response()->json($convoyeurs);
}
// L'agent affecte un convoyeur à une livraison
public function affecterConvoyeur(Request $request, $id)
{
    $request->validate([
        'id_convoyeur' => 'required|integer|exists:utilisateur,id',
    ]);

    $convoyeur = User::findOrFail($request->id_convoyeur);

    if ($convoyeur->role !== 'convoyeur') {
        return response()->json([
            'message' => 'Cet utilisateur n’est pas un convoyeur.'
        ], 422);
    }

    $livraison = Livraison::findOrFail($id);

    $livraison->update([
        'id_convoyeur' => $convoyeur->id,
    ]);

    return response()->json([
        'message' => 'Convoyeur affecté avec succès.',
        'livraison' => $livraison
    ]);
}
    // Le convoyeur consulte ses livraisons
    public function index()
    {
        $livraisons = Livraison::where('id_convoyeur', Auth::id())->get();

        return response()->json($livraisons);
    }

    // Le convoyeur consulte une livraison
    public function show($id)
    {
        $livraison = Livraison::where('id_convoyeur', Auth::id())
            ->findOrFail($id);

        return response()->json($livraison);
    }

    // Le convoyeur met à jour le statut
    public function updateStatus(Request $request, $id)
    {
        $request->validate([
            'statutLivraison' => 'required|in:En_Cours,Livree,Annulee',
        ]);

        $livraison = Livraison::where('id_convoyeur', Auth::id())
            ->findOrFail($id);

        $livraison->update([
            'statutLivraison' => $request->statutLivraison,
        ]);
// Récupérer le client de la réservation
$idClient = DB::table('reservation')
    ->where('id', $livraison->id_reservation)
    ->value('id_client');

// Notifier le client
if ($idClient) {
    Notification::create([
        'id_destinataire' => $idClient,
        'id_reservation' => $livraison->id_reservation,
        'titre' => 'Mise à jour de livraison',
        'message' => 'Le statut de votre livraison est : ' . $request->statutLivraison,
        'type' => 'Livraison',
        'statut_notification' => 'Non_lue',
    ]);
}
        return response()->json([
            'message' => 'Statut de livraison modifié avec succès.',
            'livraison' => $livraison
        ]);
    }
}
