<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Paiement extends Model
{
    protected $table = 'paiement';

    public $timestamps = false;

    protected $fillable = [
        'id_reservation',
        'montant',
        'datePaiement',
        'modePaiement',
        'referenceCMI',
        'statutPaiement',
        'id_traite_par',
        'role_traite_par',
        'dateTraitement',
        'id_demande_par',
        'role_demande_par',
        'motifRefus',
    ];

    public function reservation()
    {
        return $this->belongsTo(Reservation::class, 'id_reservation');
    }

    public function traitePar()
    {
        return $this->belongsTo(User::class, 'id_traite_par');
    }
}