import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';

import Workflows from '../Workflows';
import { getWorkflowList, getWorkflowPermissions, getWorkflowVersions } from '../../../services/workflowVersionsAPI';

const mockPush = jest.fn();
jest.mock('../../../utils/routerCompat', () => ({ useHistoryCompat: () => ({ push: mockPush }) }));
jest.mock('../../../services/workflowVersionsAPI', () => ({
  WORKFLOW_KEYS: { VIEW: 'workflow.view' },
  getWorkflowPermissions: jest.fn(),
  getWorkflowList: jest.fn(),
  getWorkflowVersions: jest.fn()
}));
jest.mock('../../../utils/toastCenter', () => ({
  __esModule: true,
  default: { success: jest.fn(), error: jest.fn() },
  getErrorToastArgs: jest.fn(() => ['x', 'y'])
}));

describe('Workflows list', () => {
  beforeEach(() => {
    mockPush.mockClear();
    (getWorkflowList as jest.Mock).mockReset();
  });

  it('while the Workflow Builder is switched off, is not available, also for a super admin', async () => {
    (getWorkflowPermissions as jest.Mock).mockResolvedValue({
      data: { entity: { enabled: false }, entityList: ['workflow.view', 'workflow.edit'] }
    });
    render(<Workflows />);

    expect(await screen.findByTestId('no-view-permission')).toHaveTextContent('Workflows are not available right now.');
    expect(screen.queryByTestId('workflows-page')).not.toBeInTheDocument();
    expect(getWorkflowList).not.toHaveBeenCalled();
  });

  it('is not available when the permissions cannot be read', async () => {
    (getWorkflowPermissions as jest.Mock).mockRejectedValue(new Error('404'));
    render(<Workflows />);

    expect(await screen.findByTestId('no-view-permission')).toHaveTextContent('Workflows are not available right now.');
    expect(getWorkflowList).not.toHaveBeenCalled();
  });

  describe('while the Workflow Builder is switched on', () => {
    const summaries = [
      {
        key: 'member-registration',
        name: 'Member registration',
        version: 1,
        hasDraft: false,
        updatedAt: '2026-12-01T05:00:00Z',
        updatedByName: null,
        formTypes: ['registration']
      },
      {
        key: 'anc',
        name: 'ANC',
        version: 7,
        hasDraft: true,
        updatedAt: '2026-12-09T05:00:00Z',
        updatedByName: 'Asha Rahman',
        formTypes: ['anc', 'rmnch_anc_summary']
      }
    ];

    beforeEach(() => {
      (getWorkflowPermissions as jest.Mock).mockResolvedValue({
        data: { entity: { enabled: true }, entityList: ['workflow.view'] }
      });
      (getWorkflowList as jest.Mock).mockResolvedValue({ data: { entityList: summaries } });
    });

    /** The names of the rows the table shows, in order. */
    const shownNames = () => screen.getAllByTestId('workflow-name').map((n) => n.textContent);
    const rowOf = (name: string) => screen.getByText(name).closest('tr') as HTMLElement;
    const searchFor = (text: string) =>
      fireEvent.change(screen.getByTestId('table-search-input'), { target: { value: text } });

    it('lists the builder workflows in the table with Version and Last updated, and no roles', async () => {
      render(<Workflows />);

      expect(await screen.findByText('ANC')).toBeInTheDocument();
      expect(shownNames()).toEqual(['Member registration', 'ANC']);
      expect(screen.getByRole('table')).toHaveTextContent('Workflow nameVersionLast updatedActions');
      expect(screen.getAllByTestId('workflow-version').map((v) => v.textContent)).toEqual(['1', '7draft']);
      expect(rowOf('ANC')).toHaveTextContent('9 Dec 2026 by Asha Rahman');
      expect(rowOf('Member registration')).toHaveTextContent('1 Dec 2026');
      expect(screen.queryByTestId('workflow-roles')).not.toBeInTheDocument();
      expect(screen.getAllByTestId('workflow-history-icon')).toHaveLength(2);
    });

    it('opens with workflow.view, and not without it (UHIS-3850)', async () => {
      const { unmount } = render(<Workflows />);
      expect(await screen.findByText('ANC')).toBeInTheDocument();
      unmount();

      (getWorkflowList as jest.Mock).mockClear();
      (getWorkflowPermissions as jest.Mock).mockResolvedValue({ data: { entity: { enabled: true }, entityList: [] } });
      render(<Workflows />);
      expect(await screen.findByTestId('no-view-permission')).toHaveTextContent('workflow.view');
      expect(getWorkflowList).not.toHaveBeenCalled();
    });

    it('marks a workflow with unpublished changes', async () => {
      render(<Workflows />);
      await screen.findByText('ANC');

      expect(screen.getAllByTestId('workflow-draft')).toHaveLength(1);
      expect(screen.getByTestId('workflow-draft')).toHaveTextContent('draft');
      expect(screen.getAllByTestId('workflow-version')[1]).toContainElement(screen.getByTestId('workflow-draft'));
    });

    it('opens the history of a workflow in the drawer without opening the workflow, and closes it', async () => {
      (getWorkflowVersions as jest.Mock).mockResolvedValue({
        data: {
          entityList: [
            {
              key: 'anc',
              version: 7,
              status: 'PUBLISHED',
              formVersions: {},
              changes: ['anc: "Weight" → "Body weight"'],
              publishedByName: 'Asha Rahman',
              publishedAt: '2026-12-09T05:00:00Z'
            },
            {
              key: 'anc',
              version: 6,
              status: 'ARCHIVED',
              formVersions: {},
              changes: ['First version'],
              publishedByName: null,
              publishedAt: '2026-12-01T05:00:00Z'
            }
          ]
        }
      });
      render(<Workflows />);
      await screen.findByText('ANC');

      fireEvent.click(within(rowOf('ANC')).getByTestId('workflow-history-icon'));

      expect(await screen.findByTestId('history-drawer')).toHaveTextContent('History · ANC');
      expect(screen.getByTestId('history')).toBeInTheDocument();
      expect(getWorkflowVersions).toHaveBeenCalledWith('anc');
      expect(screen.getAllByTestId('history-row')).toHaveLength(2);
      expect(screen.getAllByTestId('history-row')[0]).toHaveTextContent('Version 7Liveby Asha Rahman');
      expect(screen.getAllByTestId('history-row')[0]).toHaveTextContent('anc: "Weight" → "Body weight"');
      expect(screen.queryByText('Restore')).not.toBeInTheDocument();
      expect(mockPush).not.toHaveBeenCalled();

      fireEvent.click(screen.getByLabelText('Close history'));
      await waitFor(() => expect(screen.queryByTestId('history-drawer')).not.toBeInTheDocument());
    });

    it('searches by name and opens a workflow', async () => {
      render(<Workflows />);
      await screen.findByText('ANC');

      searchFor('member');
      await waitFor(() => expect(shownNames()).toEqual(['Member registration']));
      fireEvent.click(rowOf('Member registration'));
      expect(mockPush).toHaveBeenCalledWith('/workflows/member-registration/questions');
    });

    it('opens a workflow with Enter on the focused row (UHIS-3849)', async () => {
      render(<Workflows />);
      await screen.findByText('ANC');

      const row = screen.getByLabelText('Open ANC');
      expect(row).toBe(rowOf('ANC'));
      expect(row).toHaveAttribute('tabindex', '0');

      fireEvent.keyDown(row, { key: 'Enter' });

      expect(mockPush).toHaveBeenCalledWith('/workflows/anc/questions');
    });

    it('names every row and its History button for a screen reader', async () => {
      render(<Workflows />);
      await screen.findByText('ANC');

      expect(screen.getAllByTestId('workflow-name').map((n) => n.closest('tr')?.getAttribute('aria-label'))).toEqual([
        'Open Member registration',
        'Open ANC'
      ]);
      expect(screen.getByRole('button', { name: 'History of ANC' })).toBe(
        within(rowOf('ANC')).getByTestId('workflow-history-icon')
      );
      expect(screen.getByRole('button', { name: 'History of Member registration' })).toBeInTheDocument();
    });

    it('says when no workflow matches the search, ignoring case, and shows all again when cleared', async () => {
      render(<Workflows />);
      await screen.findByText('ANC');

      searchFor('anc');
      await waitFor(() => expect(shownNames()).toEqual(['ANC']));
      searchFor('xyz');
      expect(await screen.findByText('No workflows match "xyz".')).toBeInTheDocument();
      searchFor('');
      await waitFor(() => expect(shownNames()).toEqual(['Member registration', 'ANC']));
    });

    it('pages the list ten rows at a time', async () => {
      (getWorkflowList as jest.Mock).mockResolvedValue({
        data: {
          entityList: Array.from({ length: 12 }, (_, i) => ({ ...summaries[0], key: `wf-${i}`, name: `Workflow ${i}` }))
        }
      });
      render(<Workflows />);
      await screen.findByText('Workflow 0');

      expect(screen.getAllByTestId('workflow-name')).toHaveLength(10);
      expect(screen.queryByText('Workflow 10')).not.toBeInTheDocument();
    });

    it('shows an error banner with Retry when the list cannot be loaded, and Retry loads it', async () => {
      (getWorkflowList as jest.Mock).mockRejectedValueOnce(new Error('500'));
      render(<Workflows />);

      expect(await screen.findByTestId('workflow-list-error')).toHaveTextContent('The workflows could not be loaded.');
      fireEvent.click(screen.getByText('Retry'));

      expect(await screen.findByText('ANC')).toBeInTheDocument();
      expect(screen.queryByTestId('workflow-list-error')).not.toBeInTheDocument();
    });
  });
});
