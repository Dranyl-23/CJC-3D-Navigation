import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '../../App';
import { useCampusStore } from '../../state/useCampusStore';

describe('AppShell — Interactive Campus Prototype (Phase 1)', () => {
  beforeEach(() => {
    useCampusStore.setState({
      campus: null,
      buildings: [],
      facilities: [],
      manifest: null,
      loadStatus: 'idle',
      loadError: null,
      selectedBuildingId: null,
      selectedFloorId: null,
      hoveredBuildingId: null,
      searchQuery: '',
      categoryFilter: 'all',
      activePanel: 'explore',
      mobileSheetOpen: false,
      routeOriginId: null,
      routeDestinationId: null,
      routeProfile: 'standard_walking',
      allowProvisionalRoutes: false,
      routeResult: null,
      locationPermission: 'idle',
      locationMessage: null,
      webglAvailable: false,
      forceTextFallback: false,
      assetLoadError: null,
      liveAnnouncement: '',
    });
  });

  it('renders accessible 2D/text fallback automatically when WebGL is unavailable and visibly labels Owner Confirmed and Provisional records', async () => {
    render(<App />);

    await waitFor(() => {
      expect(screen.getAllByText(/Norbert Building/i).length).toBeGreaterThan(0);
    });

    expect(screen.getByText(/Accessible 2D \/ Text Mode/i)).toBeInTheDocument();
    expect(screen.getAllByText('Owner Confirmed').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Provisional').length).toBeGreaterThan(0);
    // Draft record must never render
    expect(screen.queryByText(/Unpublished Draft Candidate/i)).not.toBeInTheDocument();
  });

  it('supports keyboard-only search, building selection, honest empty indoor state, and Escape dismissal', async () => {
    const user = userEvent.setup();
    render(<App />);

    await waitFor(() => {
      expect(screen.getByRole('searchbox')).toBeInTheDocument();
    });

    const searchInput = screen.getByRole('searchbox');
    await user.click(searchInput);
    await user.type(searchInput, 'REF-02');
    await user.keyboard('{Enter}');

    await waitFor(() => {
      expect(
        screen.getByRole('article', {
          name: /Details for Single-Storey Classroom Wing \(Ref 2/i,
        }),
      ).toBeInTheDocument();
    });

    // Verifies honest Phase 5 indoor boundary (no invented room numbers)
    expect(
      screen.getByText(/Verified floor plans, room numbers, and indoor connectors have not been supplied/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/Pending Owner Verification/i)).toBeInTheDocument();

    // First Escape clears search query; second Escape dismisses details panel back to explore
    await user.keyboard('{Escape}');
    await user.keyboard('{Escape}');

    await waitFor(() => {
      expect(useCampusStore.getState().selectedBuildingId).toBeNull();
      expect(useCampusStore.getState().activePanel).toBe('explore');
    });
  });

  it('returns explicit no-route state in Directions without fabricating a synthetic path', async () => {
    const user = userEvent.setup();
    render(<App />);

    await waitFor(() => {
      expect(screen.getAllByRole('button', { name: /Directions/i }).length).toBeGreaterThan(0);
    });

    await user.click(screen.getAllByRole('button', { name: /Directions/i })[0]);

    const originSelect = screen.getByLabelText(/Starting point/i);
    const destSelect = screen.getByLabelText(/^Destination$/i);

    await user.selectOptions(originSelect, 'bldg-norbert');
    await user.selectOptions(destSelect, 'bldg-ref-02');
    await user.click(screen.getByRole('button', { name: /Check Verified Route/i }));

    await waitFor(() => {
      const planner = screen.getByRole('region', {
        name: /Campus route planner/i,
      });
      expect(
        within(planner).getByText(/No verified route available yet/i),
      ).toBeInTheDocument();
    });

    // Opting into Provisional Graph Preview computes real A* route with explicit provisional warning
    const previewCheckbox = screen.getByRole('checkbox', {
      name: /Preview Provisional Graph/i,
    });
    await user.click(previewCheckbox);
    await user.click(
      screen.getByRole('button', { name: /Preview Provisional Route/i }),
    );

    await waitFor(() => {
      expect(
        screen.getByText(/Step-by-Step Directions/i),
      ).toBeInTheDocument();
      expect(
        screen.getByText(/Provisional preview route/i),
      ).toBeInTheDocument();
    });
  });

  it('keeps search and building metadata operational if a 3D asset load error occurs (Acceptance Scenario #10)', async () => {
    const user = userEvent.setup();
    render(<App />);

    await waitFor(() => {
      expect(screen.getByRole('searchbox')).toBeInTheDocument();
    });

    act(() => {
      useCampusStore
        .getState()
        .setAssetLoadError('Simulated GLB network timeout for bldg-ref-01.');
    });

    const alertBanner = screen.getByRole('alert');
    expect(
      within(alertBanner).getByText(
        /Simulated GLB network timeout for bldg-ref-01/i,
      ),
    ).toBeInTheDocument();

    // Search remains completely responsive
    const searchInput = screen.getByRole('searchbox');
    await user.click(searchInput);
    await user.type(searchInput, 'Norbert');
    expect(screen.getByRole('listbox')).toBeInTheDocument();
  });

  it('renders scalable indoor floor tabs and restricted room badges when verified floor data is provided', async () => {
    const user = userEvent.setup();
    render(<App />);

    await waitFor(() => {
      expect(useCampusStore.getState().loadStatus).toBe('ready');
    });

    // Inject a synthetic test floor on the store to verify Phase 5 indoor extensibility
    act(() => {
      const currentBuildings = useCampusStore.getState().buildings;
      const updated = currentBuildings.map((b) =>
        b.id === 'bldg-norbert'
          ? {
              ...b,
              floors: [
                {
                  id: 'floor-test-0',
                  buildingId: 'bldg-norbert',
                  levelIndex: 0,
                  name: 'Ground Floor (Test Fixture)',
                  elevationM: 0,
                  floorplanAssetId: null,
                  confidence: 'owner_confirmed' as const,
                  status: 'published' as const,
                  rooms: [
                    {
                      id: 'room-test-1',
                      floorId: 'floor-test-0',
                      roomCode: 'TEST-101',
                      name: 'Sample Room Fixture',
                      category: 'classroom',
                      description: 'Unit test fixture only',
                      accessLevel: 'staff_only' as const,
                      accessNodeId: null,
                      confidence: 'owner_confirmed' as const,
                      status: 'published' as const,
                    },
                  ],
                },
              ],
            }
          : b,
      );
      useCampusStore.setState({ buildings: updated });
      useCampusStore.getState().selectBuilding('bldg-norbert', true);
    });

    await waitFor(() => {
      expect(
        screen.getByRole('tab', { name: /Ground Floor \(Test Fixture\)/i }),
      ).toBeInTheDocument();
    });

    await user.click(
      screen.getByRole('tab', { name: /Ground Floor \(Test Fixture\)/i }),
    );
    expect(screen.getByText('TEST-101')).toBeInTheDocument();
    expect(screen.getByText('Staff')).toBeInTheDocument();
  });
});
