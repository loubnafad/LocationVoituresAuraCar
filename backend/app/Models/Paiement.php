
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
    ];

    public function reservation()
    {
        return $this->belongsTo(Reservation::class, 'id_reservation');
    }
}
