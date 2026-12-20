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
    ];

    public function annulation()
    {
        return $this->belongsTo(Annulation::class, 'id_annulation');
    }
}
