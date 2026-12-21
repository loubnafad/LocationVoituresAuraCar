<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Notification extends Model
{
    protected $table = 'notification';

    public $timestamps = false;

    protected $fillable = [
        'id_destinataire',
        'id_reservation',
        'titre',
        'message',
        'type',
        'statut_notification',
    ];
}