<?php

namespace App\Http\Controllers;
use App\Models\Notification;
use App\Models\Livraison;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class LivraisonController extends Controller
{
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
Notification::create([
    'id_destinataire' => $livraison->id_convoyeur,
    'id_reservation' => $livraison->id_reservation,
    'titre' => 'Mise à jour de livraison',
    'message' => 'Le statut de votre livraison est : ' . $request->statutLivraison,
    'type' => 'Livraison',
    'statut_notification' => 'Non_lue',
]);
        return response()->json([
            'message' => 'Statut de livraison modifié avec succès.',
            'livraison' => $livraison
        ]);
    }
}
