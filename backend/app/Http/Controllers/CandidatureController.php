<?php

namespace App\Http\Controllers;
use App\Models\User;
use App\Models\Notification;
use App\Models\Candidature;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class CandidatureController extends Controller
{
    // Déposer une candidature
    public function store(Request $request)
    {
        $request->validate([
            'copie_permis' => 'required|file|mimes:pdf,jpg,jpeg,png|max:5120',
            'experience' => 'nullable|string',
        ]);

        $cheminPermis = $request->file('copie_permis')
            ->store('permis', 'public');

        $candidature = Candidature::create([
            'id_candidat' => Auth::id(),
            'copie_permis' => $cheminPermis,
            'experience' => $request->experience,
            'statut_candidature' => 'En_Attente',
        ]);

        return response()->json([
            'message' => 'Candidature déposée avec succès.',
            'candidature' => $candidature
        ], 201);
    }

    // Consulter toutes les candidatures (agent)
    public function index()
    {
        return response()->json(
            Candidature::orderBy('date_candidature', 'desc')->get()
        );
    }

    // Consulter ses propres candidatures (convoyeur)
    public function mesCandidatures()
    {
        return response()->json(
            Candidature::where('id_candidat', Auth::id())->get()
        );
    }

    // Accepter ou refuser une candidature (agent)
   public function updateStatus(Request $request, $id)
{
    $request->validate([
        'statut_candidature' => 'required|in:Acceptee,Refusee',
    ]);

    $candidature = Candidature::findOrFail($id);

    if ($candidature->statut_candidature !== 'En_Attente') {
        return response()->json([
            'message' => 'Cette candidature a déjà été traitée.'
        ], 400);
    }

    $candidature->update([
        'statut_candidature' => $request->statut_candidature,
        'id_traiter_par' => Auth::id(),
    ]);

    // Si la candidature est acceptée, attribuer le rôle convoyeur
    if ($request->statut_candidature === 'Acceptee') {
        User::where('id', $candidature->id_candidat)
            ->update(['role' => 'convoyeur']);
    }

    // Envoyer une notification au candidat
    Notification::create([
        'id_destinataire' => $candidature->id_candidat,
        'id_reservation' => null,
        'titre' => 'Réponse à votre candidature',
        'message' => 'Votre candidature a été ' . $request->statut_candidature . '.',
        'type' => 'Candidature',
        'statut_notification' => 'Non_lue',
    ]);

    return response()->json([
        'message' => 'Candidature traitée avec succès.',
        'candidature' => $candidature
    ]);
}
}
