<?php

namespace App\Enums;

enum EvidenceMediaType: string
{
    case Image = 'image';
    case Video = 'video';
    case Document = 'document';

    public function label(): string
    {
        return match ($this) {
            self::Image => 'Photo',
            self::Video => 'Video',
            self::Document => 'Document',
        };
    }
}
