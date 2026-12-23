<?php

namespace App\Http\Controllers;

use App\Models\Voiture;
use App\Models\VoitureImage;
use Illuminate\Database\QueryException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class VoitureAdminController extends Controller
{
    private function regles($id = null, bool $photosRequises = false): array
    {
        return [
            'marque'           => 'required|string|max:100',
            'modele'           => 'required|string|max:100',
            'immatriculation'  => ['required', 'string', 'max:50', Rule::unique('voiture', 'immatriculation')->ignore($id)],
            'prixParJour'      => 'required|numeric|min:0',
            'CategorieVoiture' => 'required|in:Ville,Mariage,Montagne,VIP',
            'StatutVoiture'    => 'required|in:Disponible,Reservee,En_Location,En_Maintenance,Indisponible',
            'nbPlaces'         => 'required|integer|min:1|max:50',
            'carburant'        => 'required|in:Essence,Diesel,Hybride,Electrique',
            'boiteVitesse'     => 'required|in:Manuelle,Automatique',
            'description'      => 'required|string',
            'images'           => ($photosRequises ? 'required' : 'nullable') . '|array|max:8',
            'principale_index' => 'nullable|integer|min:0',
            'images.*'         => 'image|mimes:jpg,jpeg,png,webp|max:2048',
        ];
    }

    // Enregistre les photos envoyées. "principale_index" = position (0, 1, 2...) de la photo
    // choisie comme principale parmi celles qui viennent d'être envoyées.
    private function ajouterImages(Voiture $voiture, Request $request): void
    {
        if (!$request->hasFile('images')) return;

        $ordre = $voiture->images()->count();
        $creees = [];

        foreach ($request->file('images') as $fichier) {
            $creees[] = $voiture->images()->create([
                'chemin'         => $fichier->store('voitures', 'public'),   // ex : voitures/xxxx.jpg
                'ordre'          => $ordre++,
                'est_principale' => false,
            ]);
        }

        $choix = $request->input('principale_index');

        if ($choix !== null && isset($creees[(int) $choix])) {
            VoitureImage::where('id_voiture', $voiture->id)->update(['est_principale' => false]);
            $creees[(int) $choix]->update(['est_principale' => true]);
        } elseif (!VoitureImage::where('id_voiture', $voiture->id)->where('est_principale', true)->exists()) {
            $creees[0]->update(['est_principale' => true]);
        }
    }

    // Toutes les voitures (même en maintenance), avec leurs photos
    public function index()
    {
        return response()->json(Voiture::with('images')->orderByDesc('id')->get());
    }

    public function store(Request $request)
    {
        $data = $request->validate($this->regles(null, true));   // au moins une photo

        $voiture = new Voiture();
        $voiture->forceFill(collect($data)->except(['images', 'principale_index'])->all())->save();
        $this->ajouterImages($voiture, $request);

        return response()->json($voiture->load('images'), 201);
    }

    public function update(Request $request, $id)
    {
        $voiture = Voiture::findOrFail($id);
        $data = $request->validate($this->regles($id, !$voiture->images()->exists()));

        $voiture->forceFill(collect($data)->except(['images', 'principale_index'])->all())->save();
        $this->ajouterImages($voiture, $request);

        return response()->json($voiture->load('images'));
    }

    // Refusée si la voiture a des réservations (clé étrangère)
    public function destroy($id)
    {
        $voiture = Voiture::with('images')->findOrFail($id);
        $chemins = $voiture->images->pluck('chemin')->all();

        try {
            $voiture->delete();
        } catch (QueryException $e) {
            return response()->json(['code' => 'liee', 'message' => 'Voiture liée à des réservations'], 409);
        }

        Storage::disk('public')->delete($chemins);
        return response()->json(['message' => 'Supprimée']);
    }

    public function destroyImage($id, $imageId)
    {
        $image = VoitureImage::where('id_voiture', $id)->findOrFail($imageId);
        $etaitPrincipale = (bool) $image->est_principale;

        Storage::disk('public')->delete($image->chemin);
        $image->delete();

        if ($etaitPrincipale) {
            VoitureImage::where('id_voiture', $id)->orderBy('ordre')->first()?->update(['est_principale' => true]);
        }

        return response()->json(Voiture::with('images')->findOrFail($id));
    }

    public function principale($id, $imageId)
    {
        VoitureImage::where('id_voiture', $id)->findOrFail($imageId);   // 404 si elle n'est pas à cette voiture
        VoitureImage::where('id_voiture', $id)->update(['est_principale' => false]);
        VoitureImage::where('id_voiture', $id)->where('id', $imageId)->update(['est_principale' => true]);

        return response()->json(Voiture::with('images')->findOrFail($id));
    }
}