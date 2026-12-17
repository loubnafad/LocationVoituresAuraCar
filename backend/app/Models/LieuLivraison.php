
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class LieuLivraison extends Model
{
    protected $table = 'lieu_livraison';

    public $timestamps = false;

    protected $fillable = [
        'ville',
        'adresse',
    ];
}
