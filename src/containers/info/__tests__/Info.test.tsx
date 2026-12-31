import React from 'react';
import { render, screen, waitFor, within } from '@testing-library/react';
import '@testing-library/jest-dom';

import APPCONSTANTS, { BACKEND_SERVICES } from '../../../constants/appConstants';
import Info, { getCommitUrl } from '../Info';

jest.mock('../../../assets/images/app-logo-name.png', () => 'logo.png');

const mockAppEnv: {
  apiBaseUrl: string;
  commitUrlTemplate?: string;
  repoNames: Record<string, string>;
  serviceAliases: Record<string, string>;
} = { apiBaseUrl: '/', repoNames: {}, serviceAliases: {} };

jest.mock('../../../config/env', () => ({
  get appEnv() {
    return mockAppEnv;
  },
}));

const TEMPLATE = 'https://git.example.org/group/{repo}/commit/{commit}';

const buildActuatorResponse = (name: string, commit = `${name}-commit`) => ({
  ok: true,
  json: async () => ({
    git: { commit },
  }),
});

describe('Info', () => {
  const mockFetch = jest.fn();

  beforeEach(() => {
    mockAppEnv.commitUrlTemplate = TEMPLATE;
    mockAppEnv.repoNames = {};
    mockAppEnv.serviceAliases = {};
    mockFetch.mockReset();
    global.fetch = mockFetch as unknown as typeof fetch;

    mockFetch.mockImplementation((url: string) => {
      if (url === '/build-info.json') {
        return Promise.resolve(buildActuatorResponse(APPCONSTANTS.APP_NAME, 'spice-web-commit'));
      }

      if (url === '/user-service/actuator/info') {
        return Promise.resolve(buildActuatorResponse('user-service'));
      }

      if (url === '/auth-service/actuator/info') {
        return Promise.reject(new Error('Service unavailable'));
      }

      return Promise.resolve({ ok: false });
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('renders loading state before build information is fetched', () => {
    mockFetch.mockImplementation(() => new Promise(() => {}));

    render(<Info />);

    expect(screen.getByText('Loading build information...')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('renders page header content', async () => {
    render(<Info />);

    expect(screen.getByAltText('Spice Web')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'Build Information' })).toBeInTheDocument();
    expect(screen.getByText('Deployment versions for Spice Web and Backend Services.')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByRole('table')).toBeInTheDocument();
    });
  });

  it('renders table headers after data is loaded', async () => {
    render(<Info />);

    await waitFor(() => {
      expect(screen.getByRole('table')).toBeInTheDocument();
    });

    expect(screen.getByRole('columnheader', { name: 'Service Name' })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Commit' })).toBeInTheDocument();
  });

  it('fetches spice-web and backend actuator endpoints', async () => {
    render(<Info />);

    await waitFor(() => {
      expect(screen.getByRole('table')).toBeInTheDocument();
    });

    expect(mockFetch).toHaveBeenCalledWith('/build-info.json');

    BACKEND_SERVICES.forEach((serviceName) => {
      expect(mockFetch).toHaveBeenCalledWith(`/${serviceName}/actuator/info`);
    });
  });

  it('displays spice-web build information from build-info.json', async () => {
    render(<Info />);

    await waitFor(() => {
      expect(screen.getByRole('table')).toBeInTheDocument();
    });

    const spiceWebRow = screen.getByRole('row', { name: /spice-web/i });

    expect(within(spiceWebRow).getByText('spice-web')).toBeInTheDocument();
    expect(within(spiceWebRow).getByRole('link', { name: 'spice-web-commit' })).toHaveAttribute(
      'href',
      'https://git.example.org/group/spice_web/commit/spice-web-commit'
    );
  });

  it('displays successful backend service build information', async () => {
    render(<Info />);

    await waitFor(() => {
      expect(screen.getByRole('table')).toBeInTheDocument();
    });

    const userServiceRow = screen.getByRole('row', { name: /user-service/i });

    expect(within(userServiceRow).getByText('user-service')).toBeInTheDocument();
    expect(within(userServiceRow).getByRole('link', { name: 'user-service-commit' })).toHaveAttribute(
      'href',
      'https://git.example.org/group/user-service/commit/user-service-commit'
    );
  });

  it('displays N/A when a backend service request fails', async () => {
    render(<Info />);

    await waitFor(() => {
      expect(screen.getByRole('table')).toBeInTheDocument();
    });

    const authServiceRow = screen.getByRole('row', { name: /auth-service/i });
    const cells = within(authServiceRow).getAllByRole('cell');

    expect(cells[0]).toHaveTextContent('auth-service');
    expect(cells[1]).toHaveTextContent(APPCONSTANTS.NOT_AVAILABLE);
    expect(within(authServiceRow).queryByRole('link')).not.toBeInTheDocument();
  });

  it('displays N/A when a backend service responds with a non-ok status', async () => {
    render(<Info />);

    await waitFor(() => {
      expect(screen.getByRole('table')).toBeInTheDocument();
    });

    const adminServiceRow = screen.getByRole('row', { name: /admin-service/i });
    const cells = within(adminServiceRow).getAllByRole('cell');

    expect(cells[0]).toHaveTextContent('admin-service');
    expect(cells[1]).toHaveTextContent(APPCONSTANTS.NOT_AVAILABLE);
    expect(within(adminServiceRow).queryByRole('link')).not.toBeInTheDocument();
  });

  it('builds commit links from the template, mapping auth-service to the user-service repository', () => {
    expect(getCommitUrl('auth-service', 'abc123')).toBe('https://git.example.org/group/user-service/commit/abc123');
  });

  it('uses configured repository names over the built-in ones', () => {
    mockAppEnv.repoNames = { 'user-service': 'spice-user-service' };

    expect(getCommitUrl('user-service', 'abc123')).toBe(
      'https://git.example.org/group/spice-user-service/commit/abc123'
    );
  });

  it('shows commit IDs as plain text when no template is configured', async () => {
    mockAppEnv.commitUrlTemplate = undefined;

    render(<Info />);

    expect(await screen.findByText('spice-web-commit')).toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('calls actuators by their configured alias', async () => {
    mockAppEnv.serviceAliases = { 'fhir-mapper': 'fhirmapper-service' };

    render(<Info />);
    await screen.findByRole('table');

    expect(mockFetch).toHaveBeenCalledWith('/fhirmapper-service/actuator/info');
    expect(mockFetch).toHaveBeenCalledWith('/fhir-server/actuator/info');
  });

  it('displays the simple-integration-service commit with a link to its repository', async () => {
    mockFetch.mockImplementation((url: string) =>
      Promise.resolve(
        url === '/simple-integration-service/actuator/info'
          ? buildActuatorResponse('simple-integration-service', 'sis-full-commit-id')
          : { ok: false }
      )
    );

    render(<Info />);

    const serviceCell = await screen.findByText('simple-integration-service');
    const serviceRow = serviceCell.closest('tr') as HTMLElement;
    const link = within(serviceRow).getByRole('link', { name: 'sis-full-commit-id' });

    expect(mockFetch).toHaveBeenCalledWith('/simple-integration-service/actuator/info');
    expect(link).toHaveAttribute(
      'href',
      'https://git.example.org/group/simple-integration-service/commit/sis-full-commit-id'
    );
  });

  it('shows simple-integration-service as not available when the service is down', async () => {
    mockFetch.mockImplementation((url: string) =>
      url === '/simple-integration-service/actuator/info'
        ? Promise.reject(new Error('Service unavailable'))
        : Promise.resolve({ ok: false })
    );

    render(<Info />);

    const serviceCell = await screen.findByText('simple-integration-service');
    const serviceRow = serviceCell.closest('tr') as HTMLElement;

    expect(within(serviceRow).getAllByRole('cell')[1]).toHaveTextContent(APPCONSTANTS.NOT_AVAILABLE);
    expect(within(serviceRow).queryByRole('link')).not.toBeInTheDocument();
    expect(screen.getByRole('table')).toBeInTheDocument();
  });

  it('returns null when commit is unavailable', () => {
    expect(getCommitUrl('spice-web', APPCONSTANTS.NOT_AVAILABLE)).toBeNull();
  });


  it('renders one row for spice-web and each backend service', async () => {
    render(<Info />);

    await waitFor(() => {
      expect(screen.getByRole('table')).toBeInTheDocument();
    });

    const rows = screen.getAllByRole('row');

    expect(rows).toHaveLength(1 + BACKEND_SERVICES.length + 1);
  });
});
