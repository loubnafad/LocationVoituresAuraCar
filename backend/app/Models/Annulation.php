<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Annulation extends Model
{
    protected $table = 'annulation';

    public $timestamps = false;

    protected $fillable = [
        'id_reservation',
        'dateAnnulation',
        'montantRembourse',
        'motif',
        'statutAnnulation',
        'id_traite_par',
        'role_traite_par',
        'dateTraitement',
        'id_demande_par',
        'role_demande_par',
    ];

    public function reservation()
    {
        return $this->belongsTo(Reservation::class, 'id_reservation');
    }

    public function remboursement()
    {
        return $this->hasOne(Remboursement::class, 'id_annulation');
    }

    public function traitePar()
    {
        return $this->belongsTo(User::class, 'id_traite_par');
    }
}