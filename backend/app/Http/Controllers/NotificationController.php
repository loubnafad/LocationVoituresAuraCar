<?php

namespace App\Http\Controllers;

use App\Models\Notification;
use Illuminate\Support\Facades\Auth;

class NotificationController extends Controller
{
    // Consulter ses notifications
    public function index()
    {
        return response()->json(
            Notification::where('id_destinataire', Auth::id())
                ->orderBy('date_envoi', 'desc')
                ->get()
        );
    }

    // Marquer une notification comme lue
    public function marquerCommeLue($id)
    {
        $notification = Notification::where(
            'id_destinataire',
            Auth::id()
        )->findOrFail($id);

        $notification->update([
            'statut_notification' => 'Lue'
        ]);

        return response()->json([
            'message' => 'Notification marquée comme lue.'
        ]);
    }
}