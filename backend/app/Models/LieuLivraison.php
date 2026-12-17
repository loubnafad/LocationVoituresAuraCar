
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

    // Un lieu peut être utilisé dans plusieurs livraisons
    public function livraisons()
    {
        return $this->hasMany(Livraison::class, 'id_lieu_livraison');
    }
}
