<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Remboursement extends Model
{
    protected $table = 'remboursement';

    public $timestamps = false;

    protected $fillable = [
        'id_annulation',
        'montant',
        'dateRemboursement',
        'referenceCMI',
        'statutRemboursement',
        'id_traite_par',
        'role_traite_par',
        'dateTraitement',
        'motifRefus',
    ];

    public function annulation()
    {
        return $this->belongsTo(Annulation::class, 'id_annulation');
    }

    public function traitePar()
    {
        return $this->belongsTo(User::class, 'id_traite_par');
    }
}