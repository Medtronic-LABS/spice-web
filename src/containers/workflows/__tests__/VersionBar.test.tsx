import { fireEvent, render, screen, waitFor } from '@testing-library/react';

import VersionBar, { problemLink } from '../VersionBar';
import toastCenter from '../../../utils/toastCenter';
import {
  discardWorkflowDraft,
  getWorkflowDraft,
  getWorkflowVersions,
  publishWorkflow,
  restoreWorkflowVersion
} from '../../../services/workflowVersionsAPI';

jest.mock('../../../services/workflowVersionsAPI', () => ({
  WORKFLOW_KEYS: jest.requireActual('../../../services/workflowVersionsAPI').WORKFLOW_KEYS,
  getWorkflowDraft: jest.fn(),
  getWorkflowVersions: jest.fn(),
  publishWorkflow: jest.fn(),
  discardWorkflowDraft: jest.fn(),
  restoreWorkflowVersion: jest.fn()
}));
const mockPush = jest.fn();
jest.mock('../../../utils/routerCompat', () => ({ useHistoryCompat: () => ({ push: mockPush }) }));
jest.mock('../../../utils/toastCenter', () => ({
  __esModule: true,
  default: { success: jest.fn(), error: jest.fn() }
}));

const withDraft = {
  key: 'anc',
  name: 'ANC',
  liveVersion: 3,
  hasDraft: true,
  draftVersion: 4,
  changes: ['anc: "Weight" → "Body weight"', 'anc: 2 Bangla translations changed'],
  problems: [],
  warnings: ['anc: 3 Bangla texts are missing; they will show in English.'],
  updatedByName: 'Asha Rahman',
  updatedAt: '2026-12-08T10:00:00Z',
  forms: []
};
const noDraft = { ...withDraft, hasDraft: false, draftVersion: null, changes: [], updatedByName: null };

const ALL = ['workflow.view', 'workflow.edit', 'workflow.translate', 'workflow.publish'];

describe('VersionBar (UHIS-3819 draft, publish, history)', () => {
  const onChanged = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    (getWorkflowDraft as jest.Mock).mockResolvedValue({ data: { entity: withDraft } });
    (publishWorkflow as jest.Mock).mockResolvedValue({});
    (discardWorkflowDraft as jest.Mock).mockResolvedValue({});
    (restoreWorkflowVersion as jest.Mock).mockResolvedValue({});
  });

  it('shows the live version, the draft and what it changes', async () => {
    render(<VersionBar workflowKey='anc' refreshKey={0} onChanged={onChanged} permissions={ALL} />);

    expect(await screen.findByTestId('live-version')).toHaveTextContent('Live version 3');
    expect(screen.getByTestId('draft-badge')).toHaveTextContent('Draft version 4');
    expect(screen.getByTestId('draft-changes')).toHaveTextContent('anc: "Weight" → "Body weight"');
    expect(screen.getByText(/last saved by Asha Rahman/)).toBeInTheDocument();
  });

  it('publishes after confirming, sending the live version it was based on', async () => {
    render(<VersionBar workflowKey='anc' refreshKey={0} onChanged={onChanged} permissions={ALL} />);
    fireEvent.click(await screen.findByTestId('publish'));

    // UHIS-4043: the confirmation is the shared modal
    expect(await screen.findByTestId('publish-confirm')).toHaveTextContent(
      'Health workers will get it on their next sync.'
    );
    expect(screen.getByTestId('modal-title')).toHaveTextContent('Publish version 4?');
    expect(screen.getByTestId('modal-form')).toContainElement(screen.getByTestId('publish-confirm'));
    (getWorkflowDraft as jest.Mock).mockResolvedValue({ data: { entity: { ...noDraft, liveVersion: 4 } } });
    fireEvent.click(screen.getByTestId('publish-confirm-button'));

    await waitFor(() => expect(publishWorkflow).toHaveBeenCalledWith('anc', 3));
    expect(await screen.findByTestId('live-version')).toHaveTextContent('Live version 4');
    expect(onChanged).toHaveBeenCalled();
    expect(screen.queryByTestId('modal-form')).not.toBeInTheDocument();
  });

  it('closes the publish confirmation on Cancel without publishing', async () => {
    render(<VersionBar workflowKey='anc' refreshKey={0} onChanged={onChanged} permissions={ALL} />);
    fireEvent.click(await screen.findByTestId('publish'));
    await screen.findByTestId('publish-confirm');

    fireEvent.click(screen.getByText('Cancel'));
    expect(screen.queryByTestId('publish-confirm')).not.toBeInTheDocument();
    expect(publishWorkflow).not.toHaveBeenCalled();
  });

  it('says which name health workers will start seeing when the display name changes (UHIS-3821)', async () => {
    const named = {
      ...withDraft,
      displayNameEditable: true,
      displayName: { en: 'Antenatal care', bn: '' },
      liveDisplayName: { en: '', bn: '' }
    };
    (getWorkflowDraft as jest.Mock).mockResolvedValue({ data: { entity: named } });
    const onLoaded = jest.fn();
    render(<VersionBar workflowKey='anc' refreshKey={0} onChanged={onChanged} permissions={ALL} onLoaded={onLoaded} />);
    fireEvent.click(await screen.findByTestId('publish'));

    expect(await screen.findByTestId('publish-name')).toHaveTextContent(
      'Health workers will start seeing “Antenatal care”.'
    );
    expect(onLoaded).toHaveBeenCalledWith(named);
  });

  it('says nothing about a name for a workflow that is not a tile', async () => {
    render(<VersionBar workflowKey='anc' refreshKey={0} onChanged={onChanged} permissions={ALL} />);
    fireEvent.click(await screen.findByTestId('publish'));

    expect(await screen.findByTestId('publish-confirm')).toBeInTheDocument();
    expect(screen.queryByTestId('publish-name')).not.toBeInTheDocument();
  });

  it("names the tile health workers will see: the live display name, else the app's own (PRD UC-06)", async () => {
    (getWorkflowDraft as jest.Mock).mockResolvedValue({
      data: { entity: { ...withDraft, displayNameEditable: true, displayName: { en: '', bn: '' } } }
    });
    render(<VersionBar workflowKey='anc' refreshKey={0} onChanged={onChanged} permissions={ALL} appName='ANC' />);
    fireEvent.click(await screen.findByTestId('publish'));

    expect(await screen.findByTestId('publish-name')).toHaveTextContent('Health workers will start seeing “ANC”.');
  });

  it('lists the problems as links to where they are fixed and does not publish (UHIS-3820, PRD UC-06)', async () => {
    (getWorkflowDraft as jest.Mock).mockResolvedValue({
      data: {
        entity: {
          ...withDraft,
          problems: [
            {
              path: 'anc.formLayout[weight].title',
              formType: 'anc',
              fieldId: 'weight',
              message: 'weight: Add a display name.'
            }
          ]
        }
      }
    });
    render(<VersionBar workflowKey='anc' refreshKey={0} onChanged={onChanged} permissions={ALL} />);

    expect(await screen.findByTestId('draft-problems')).toHaveTextContent(
      'Fix these before publishing:weight: Add a display name.'
    );
    fireEvent.click(screen.getByTestId('publish'));
    await waitFor(() => expect(toastCenter.error).toHaveBeenCalledWith('Not published', expect.any(String)));
    expect(screen.queryByTestId('publish-confirm')).not.toBeInTheDocument();

    fireEvent.click(screen.getByTestId('problem-link'));
    expect(mockPush).toHaveBeenCalledWith('/workflows/anc/questions?form=anc&edit=weight');
  });

  it('warns about missing Bangla before publishing without blocking it', async () => {
    render(<VersionBar workflowKey='anc' refreshKey={0} onChanged={onChanged} permissions={ALL} />);
    fireEvent.click(await screen.findByTestId('publish'));

    expect(await screen.findByTestId('publish-warning')).toHaveTextContent('3 Bangla texts are missing');
    expect(screen.getByTestId('publish-confirm-button')).not.toBeDisabled();
  });

  it('greys out Publish and has no Discard without a draft (UHIS-3849)', async () => {
    (getWorkflowDraft as jest.Mock).mockResolvedValue({ data: { entity: noDraft } });
    render(<VersionBar workflowKey='anc' refreshKey={0} onChanged={onChanged} permissions={ALL} />);

    expect(await screen.findByText('No unpublished changes')).toBeInTheDocument();
    expect(screen.getByTestId('publish')).toBeDisabled();
    expect(screen.queryByTestId('discard')).not.toBeInTheDocument();
  });

  it('lists the history and restores an older version into a draft', async () => {
    (getWorkflowDraft as jest.Mock).mockResolvedValue({ data: { entity: noDraft } });
    (getWorkflowVersions as jest.Mock).mockResolvedValue({
      data: {
        entityList: [
          {
            version: 3,
            status: 'PUBLISHED',
            changes: ['anc: "Weight" → "Body weight"'],
            publishedByName: 'Asha Rahman',
            publishedAt: null
          },
          { version: 2, status: 'ARCHIVED', changes: ['anc: 1 other change'], publishedByName: null, publishedAt: null }
        ]
      }
    });
    render(<VersionBar workflowKey='anc' refreshKey={0} onChanged={onChanged} permissions={ALL} />);
    fireEvent.click(await screen.findByTestId('history-toggle'));

    const rows = await screen.findAllByTestId('history-row');
    expect(screen.getByTestId('history-drawer')).toContainElement(rows[0]);
    expect(rows).toHaveLength(2);
    expect(rows[0]).toHaveTextContent('Version 3Liveby Asha Rahman');
    fireEvent.click(screen.getByText('Restore'));

    await waitFor(() => expect(restoreWorkflowVersion).toHaveBeenCalledWith('anc', 2));
  });

  it('hides Publish and Discard without workflow.publish, and Restore without workflow.edit (UHIS-3824)', async () => {
    (getWorkflowVersions as jest.Mock).mockResolvedValue({
      data: { entityList: [{ version: 2, status: 'ARCHIVED', changes: [], publishedByName: null, publishedAt: null }] }
    });
    const { unmount } = render(
      <VersionBar
        workflowKey='anc'
        refreshKey={0}
        onChanged={onChanged}
        permissions={['workflow.view', 'workflow.translate']}
      />
    );
    expect(await screen.findByTestId('draft-badge')).toBeInTheDocument();
    expect(screen.queryByTestId('publish')).not.toBeInTheDocument();
    expect(screen.queryByTestId('discard')).not.toBeInTheDocument();
    unmount();

    (getWorkflowDraft as jest.Mock).mockResolvedValue({ data: { entity: noDraft } });
    render(<VersionBar workflowKey='anc' refreshKey={0} onChanged={onChanged} permissions={['workflow.view']} />);
    fireEvent.click(await screen.findByTestId('history-toggle'));
    expect(await screen.findByTestId('history-row')).toBeInTheDocument();
    expect(screen.queryByText('Restore')).not.toBeInTheDocument();
  });

  it('discards the draft after confirming', async () => {
    render(<VersionBar workflowKey='anc' refreshKey={0} onChanged={onChanged} permissions={ALL} />);
    // a red filled primary button in the bar and in the modal (UHIS-4043)
    expect(await screen.findByTestId('discard')).toHaveClass('primary-btn', 'destructive');
    fireEvent.click(screen.getByTestId('discard'));
    expect(screen.getByTestId('modal-title')).toHaveTextContent('Discard draft?');
    expect(screen.getByTestId('discard-confirm-button')).toHaveClass('primary-btn', 'destructive');
    expect(screen.getByText(/The live version 3 stays as it is/)).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('discard-confirm-button'));

    await waitFor(() => expect(discardWorkflowDraft).toHaveBeenCalledWith('anc'));
    await waitFor(() => expect(screen.queryByTestId('modal-form')).not.toBeInTheDocument());
  });

  it('closes the discard confirmation on Cancel without discarding', async () => {
    render(<VersionBar workflowKey='anc' refreshKey={0} onChanged={onChanged} permissions={ALL} />);
    fireEvent.click(await screen.findByTestId('discard'));

    fireEvent.click(screen.getByText('Cancel'));
    expect(screen.queryByTestId('modal-form')).not.toBeInTheDocument();
    expect(discardWorkflowDraft).not.toHaveBeenCalled();
  });

  it('has Edit details, History, Save draft and Publish in the header (PRD UC-06)', async () => {
    const onEditDetails = jest.fn();
    render(
      <VersionBar
        workflowKey='anc'
        refreshKey={0}
        onChanged={onChanged}
        permissions={ALL}
        onEditDetails={onEditDetails}
      />
    );
    await screen.findByTestId('publish');
    expect(screen.getByTestId('edit-details')).toHaveTextContent('Edit details');
    expect(screen.getByTestId('history-toggle')).toHaveTextContent('History');
    expect(screen.getByTestId('save-draft')).toHaveTextContent('Save draft');

    fireEvent.click(screen.getByTestId('edit-details'));
    expect(onEditDetails).toHaveBeenCalled();
  });

  it('Save draft saves and says "Draft saved."', async () => {
    render(<VersionBar workflowKey='anc' refreshKey={0} onChanged={onChanged} permissions={ALL} />);
    fireEvent.click(await screen.findByTestId('save-draft'));

    await waitFor(() => expect(toastCenter.success).toHaveBeenCalledWith('Draft saved.', expect.any(String)));
    expect(getWorkflowDraft).toHaveBeenCalledTimes(2);
  });

  it('closes the history drawer', async () => {
    (getWorkflowVersions as jest.Mock).mockResolvedValue({ data: { entityList: [] } });
    render(<VersionBar workflowKey='anc' refreshKey={0} onChanged={onChanged} permissions={ALL} />);
    fireEvent.click(await screen.findByTestId('history-toggle'));
    expect(await screen.findByTestId('history-drawer')).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText('Close history'));
    expect(screen.queryByTestId('history-drawer')).not.toBeInTheDocument();
  });

  it('a viewer has no Save draft', async () => {
    render(<VersionBar workflowKey='anc' refreshKey={0} onChanged={onChanged} permissions={['workflow.view']} />);
    await screen.findByTestId('draft-badge');
    expect(screen.queryByTestId('save-draft')).not.toBeInTheDocument();
  });
});

describe('problemLink', () => {
  const p = (path: string, formType: any, fieldId: any) => ({ path, formType, fieldId, message: '' });

  it('sends each problem to where it is fixed', () => {
    expect(problemLink('anc', p('anc.displayName.en', null, null))).toBe('/workflows/anc');
    expect(problemLink('anc', p('anc.eligibility.lower', null, null))).toBe('/workflows/anc');
    expect(problemLink('anc', p('anc|weight|title', 'anc', 'weight'))).toBe('/workflows/anc/translations');
    expect(problemLink('anc', p('anc.formLayout[weight].title', 'anc', 'weight'))).toBe(
      '/workflows/anc/questions?form=anc&edit=weight'
    );
    expect(problemLink('anc', p('anc', 'anc', null))).toBe('/workflows/anc/questions?form=anc');
  });
});
