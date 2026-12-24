import type { Building, Facility, SearchResultItem } from '../campus-data/types';

/**
 * Pure search engine across published campus entities (buildings, floors/rooms, facilities).
 * Enforces `status === 'published'` defensively so drafts never surface in search results.
 */
export function searchCampusEntities(
  buildings: Building[],
  facilities: Facility[],
  rawQuery: string,
  categoryFilter: string = 'all',
): SearchResultItem[] {
  const query = rawQuery.trim().toLowerCase();
  const results: SearchResultItem[] = [];

  for (const building of buildings) {
    if (building.status !== 'published') continue;

    const categoryMatches =
      categoryFilter === 'all' || building.category === categoryFilter;

    if (categoryMatches) {
      const buildingHaystack = [
        building.name,
        building.code,
        building.categoryLabel,
        building.description,
        ...building.aliases,
      ]
        .join(' ')
        .toLowerCase();

      if (!query || buildingHaystack.includes(query)) {
        results.push({
          id: building.id,
          entityType: 'building',
          title: building.name,
          subtitle:
            building.floors.length > 0
              ? `${building.floors.length} verified floor(s)`
              : 'Exterior provisional blockout · Floors not yet verified',
          code: building.code,
          buildingId: building.id,
          floorId: null,
          confidence: building.confidence,
          categoryLabel: building.categoryLabel,
        });
      }
    }

    // Scalable indoor search: automatically includes published rooms once added in Phase 5
    for (const floor of building.floors) {
      if (floor.status !== 'published') continue;
      for (const room of floor.rooms) {
        if (room.status !== 'published') continue;
        if (categoryFilter !== 'all' && room.category !== categoryFilter) continue;

        const roomHaystack = [
          room.roomCode,
          room.name,
          room.category,
          room.description,
          building.name,
          building.code,
          floor.name,
        ]
          .join(' ')
          .toLowerCase();

        if (!query || roomHaystack.includes(query)) {
          results.push({
            id: room.id,
            entityType: 'room',
            title: `${room.roomCode} — ${room.name}`,
            subtitle: `${building.name} · ${floor.name}`,
            code: room.roomCode,
            buildingId: building.id,
            floorId: floor.id,
            confidence: room.confidence,
            categoryLabel: room.category,
          });
        }
      }
    }
  }

  for (const facility of facilities) {
    if (facility.status !== 'published') continue;
    if (categoryFilter !== 'all' && facility.category !== categoryFilter) continue;

    const facilityHaystack = [
      facility.name,
      facility.category,
      facility.description,
    ]
      .join(' ')
      .toLowerCase();

    if (!query || facilityHaystack.includes(query)) {
      const parentBuilding = buildings.find((b) => b.id === facility.buildingId);
      results.push({
        id: facility.id,
        entityType: 'facility',
        title: facility.name,
        subtitle: parentBuilding ? parentBuilding.name : 'Campus Facility',
        code: facility.category.toUpperCase(),
        buildingId: facility.buildingId ?? '',
        floorId: facility.floorId,
        confidence: facility.confidence,
        categoryLabel: facility.category,
      });
    }
  }

  return results;
}
