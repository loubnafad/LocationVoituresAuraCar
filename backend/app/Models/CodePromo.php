<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CodePromo extends Model
{
    protected $table = 'code_promo';

    protected $primaryKey = 'codePromo';

    public $incrementing = false;

    protected $keyType = 'string';

    public $timestamps = false;

    protected $fillable = [
        'codePromo',
        'reduction',
        'dateExpiration',
        'actif',
        'id_admin',
        'id_client',
    ];
}