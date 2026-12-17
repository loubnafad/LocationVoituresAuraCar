<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Candidature extends Model
{
    protected $table = 'candidature';

    public $timestamps = false;

    protected $fillable = [
        'id_candidat',
        'id_traiter_par',
        'copie_permis',
        'experience',
        'statut_candidature',
    ];
}