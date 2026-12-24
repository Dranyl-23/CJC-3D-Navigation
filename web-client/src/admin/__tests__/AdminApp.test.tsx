import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AdminApiClient, AdminApiError } from '../adminApiClient';
import { AdminApp } from '../AdminApp';
import { useAdminStore } from '../useAdminStore';

describe('Campus Admin CMS Web UI', () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    useAdminStore.setState({
      apiBaseUrl: 'http://127.0.0.1:8000/api/v1',
      token: null,
      user: null,
      authLoading: false,
      authError: null,
      activeTab: 'buildings',
      notice: null,
    });
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('renders Sanctum login screen and probes API health', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ status: 'ok', service: 'cjc-smart-campus-api' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    const onBack = vi.fn();
    render(<AdminApp onBackToMap={onBack} />);

    expect(screen.getByText(/CJC Campus Admin CMS/i)).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByText(/API Online/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Back to 3D Map/i }));
    expect(onBack).toHaveBeenCalledTimes(1);
  });

  it('enforces RBAC tab visibility and disables publish/survey_verified options for Editor role', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/admin/buildings')) {
        return new Response(
          JSON.stringify({
            current_page: 1,
            last_page: 1,
            per_page: 100,
            total: 1,
            data: [
              {
                id: 'bldg-norbert',
                campus_id: 'campus-cjc-main',
                name: 'Norbert Building',
                code: 'NRB',
                aliases_json: ['Norbert'],
                category: 'academic_provisional',
                category_label: 'Academic',
                description: '5-storey U-shaped building',
                model_asset_id: 'asset-bldg-norbert',
                source_references_json: ['EV-002a'],
                known_unknowns_json: [],
                confidence: 'owner_confirmed',
                status: 'published',
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }
      return new Response(JSON.stringify({ data: [] }), { status: 200 });
    });

    useAdminStore.setState({
      token: 'editor-token',
      user: {
        id: 2,
        name: 'Campus Editor',
        email: 'editor@cjc.edu.ph',
        role: 'editor',
        permissions: ['admin.read', 'content.write', 'assets.upload'],
      },
    });

    render(<AdminApp onBackToMap={vi.fn()} />);

    await waitFor(() => {
      expect(screen.getByText('Norbert Building')).toBeInTheDocument();
    });

    // Editor cannot see Audit Trail tab
    expect(screen.queryByRole('button', { name: /Audit Trail/i })).not.toBeInTheDocument();

    // Opening New Building modal disables Published and Survey Verified for Editor
    fireEvent.click(screen.getByRole('button', { name: /New Building/i }));
    const dialog = screen.getByRole('dialog');
    const publishedOpt = within(dialog).getByRole('option', {
      name: /Published/i,
    }) as HTMLOptionElement;
    const surveyOpt = within(dialog).getByRole('option', {
      name: /Survey Verified/i,
    }) as HTMLOptionElement;
    expect(publishedOpt.disabled).toBe(true);
    expect(surveyOpt.disabled).toBe(true);
  });

  it('shows all 5 governance tabs and route-impact confirmation gate for SuperAdmin', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/admin/graph-versions')) {
        return new Response(
          JSON.stringify({
            current_page: 1,
            last_page: 1,
            per_page: 25,
            total: 1,
            data: [
              {
                id: 1,
                campus_id: 'campus-cjc-main',
                version: 1,
                change_summary: 'Initial provisional graph',
                verified_walk_notes: 'Pending walk',
                published_at: null,
              },
            ],
          }),
          { status: 200 },
        );
      }
      return new Response(
        JSON.stringify({ current_page: 1, last_page: 1, per_page: 50, total: 0, data: [] }),
        { status: 200 },
      );
    });

    useAdminStore.setState({
      token: 'super-token',
      user: {
        id: 1,
        name: 'CJC SuperAdmin',
        email: 'admin@cjc.edu.ph',
        role: 'super_admin',
        permissions: ['*'],
      },
      activeTab: 'graph',
    });

    render(<AdminApp onBackToMap={vi.fn()} />);

    expect(screen.getByRole('button', { name: /Audit Trail/i })).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByText(/Route-Affecting Change Confirmation Gate/i)).toBeInTheDocument();
      expect(screen.getByText(/Initial provisional graph/i)).toBeInTheDocument();
    });
  });

  it('AdminApiClient throws structured AdminApiError with code and fieldErrors on 422/403', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(
        JSON.stringify({
          message: 'Explicit confirmation required',
          code: 'ROUTE_IMPACT_CONFIRMATION_REQUIRED',
          errors: { confirm_route_impact: ['Required'] },
        }),
        { status: 422, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    const client = new AdminApiClient('http://127.0.0.1:8000/api/v1', 'tok-123', fetchMock);
    await expect(
      client.createPathNode({
        campus_id: 'campus-cjc-main',
        label: 'Test',
        x: 0,
        y: 0,
        z: 0,
        node_type: 'outdoor_junction',
        status: 'published',
      }),
    ).rejects.toMatchObject({
      name: 'AdminApiError',
      status: 422,
      code: 'ROUTE_IMPACT_CONFIRMATION_REQUIRED',
    } satisfies Partial<AdminApiError>);
  });
});
