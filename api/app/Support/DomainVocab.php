<?php

namespace App\Support;

final class DomainVocab
{
    public const STATUSES = ['draft', 'in_review', 'published', 'archived'];

    public const CONFIDENCE_LEVELS = ['provisional', 'owner_confirmed', 'survey_verified'];

    public const ACCESS_LEVELS = ['public', 'staff_only', 'restricted'];

    public const ENTRANCE_ACCESS_TYPES = ['main', 'secondary', 'accessible', 'service', 'emergency'];

    public const BUILDING_CATEGORIES = [
        'academic_provisional',
        'administrative',
        'student_services',
        'other',
    ];

    public const NODE_TYPES = [
        'outdoor_junction',
        'entrance',
        'corridor_junction',
        'room_access',
        'stair_bottom',
        'stair_top',
        'ramp_bottom',
        'ramp_top',
        'elevator_lobby',
        'destination',
    ];

    public const INDOOR_NODE_TYPES = [
        'corridor_junction',
        'room_access',
        'stair_bottom',
        'stair_top',
        'ramp_bottom',
        'ramp_top',
        'elevator_lobby',
    ];

    public const EDGE_TYPES = [
        'walkway',
        'corridor',
        'doorway',
        'stairs',
        'ramp',
        'elevator',
        'crossing',
    ];

    public const DIRECTIONALITIES = ['bidirectional', 'one_way'];

    public const ACCESSIBLE_STATES = ['yes', 'no', 'unknown'];

    public const ROUTE_PROFILES = ['standard_walking', 'step_free', 'staff_restricted'];
}
