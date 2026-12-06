<?php

namespace App\Features\Incidents\Actions;

use App\Models\Incident;
use App\Models\IncidentNote;
use App\Models\User;

class AddIncidentNoteAction
{
    public function execute(Incident $incident, User $author, string $body): IncidentNote
    {
        return $incident->notes()->create([
            'author_id' => $author->id,
            'body' => trim($body),
        ]);
    }
}
