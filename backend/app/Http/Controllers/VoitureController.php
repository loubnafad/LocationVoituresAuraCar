<?php

namespace App\Http\Controllers;

use App\Models\Voiture;

class VoitureController extends Controller
{
    public function index()
    {
        // TODO membre 1 : ajouter le filtre par dates (date_debut, date_fin)
        return response()->json(Voiture::all());
    }

    public function show($id)
    {
        return response()->json(Voiture::findOrFail($id));
    }
}
