import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import configureStore from 'redux-mock-store';

import WorkflowPage from '../WorkflowPage';
import { PROTECTED_ROUTES } from '../../../constants/route';
import { getClinicalWorkflows } from '../../../services/clinicalFormsAPI';
import { getWorkflowPermissions } from '../../../services/workflowVersionsAPI';
import { setWorkflowTitle } from '../../../store/common/actions';

const mockPush = jest.fn();
jest.mock('../../../utils/routerCompat', () => ({ useHistoryCompat: () => ({ push: mockPush }) }));
import { SEEDED_ROWS } from '../../../tests/mockData/workflowCatalogConstants';

jest.mock('../../../services/clinicalFormsAPI');
jest.mock('../../../services/workflowVersionsAPI', () => ({
  ...jest.requireActual('../../../services/workflowVersionsAPI'),
  getWorkflowPermissions: jest.fn()
}));
jest.mock('../VersionBar', () => {
  const { useEffect } = jest.requireActual('react');
  const MockVersionBar = ({ workflowKey, onLoaded, refreshKey }: any) => {
    useEffect(() => onLoaded?.({ liveDisplayName: { en: mockLiveName, bn: '' } }), [onLoaded]);
    return (
      <div data-testid='version-bar' data-refresh={refreshKey}>
        versions of {workflowKey}
      </div>
    );
  };
  return { __esModule: true, default: MockVersionBar };
});
let mockLiveName = '';
jest.mock('../../../utils/toastCenter', () => ({
  __esModule: true,
  default: { success: jest.fn(), error: jest.fn() },
  getErrorToastArgs: jest.fn(() => ['x', 'y'])
}));
jest.mock('../WorkflowDetails', () => ({
  __esModule: true,
  default: ({ row, onNext }: any) => (
    <div data-testid='step-details'>
      details of {row.key}
      <button onClick={onNext}>next</button>
    </div>
  )
}));
jest.mock('../QuestionsList', () => ({
  __esModule: true,
  default: ({ formType, onEdit, workflowKey, formTabs, reloadKey }: any) => (
    <div>
      {formTabs}
      <button data-testid='editor' data-reload={reloadKey} onClick={() => onEdit('fam', 'q1')}>
        editing {formType} {workflowKey ? `draft of ${workflowKey}` : 'live form'}
      </button>
    </div>
  )
}));
jest.mock('../QuestionRename', () => ({
  __esModule: true,
  default: ({ formType, fieldId, onSaved, onDone }: any) => (
    <div data-testid='question-rename'>
      renaming {formType} {fieldId}
      <button onClick={onSaved}>rename autosaved</button>
      <button onClick={onDone}>rename done</button>
    </div>
  )
}));
jest.mock('../Translations', () => {
  const { useState } = jest.requireActual('react');
  const MockTranslations = ({ onSaved }: any) => {
    const [typed, setTyped] = useState('');
    return (
      <div>
        <input aria-label='bangla' value={typed} onChange={(e: any) => setTyped(e.target.value)} />
        <button onClick={onSaved}>autosave</button>
      </div>
    );
  };
  return { __esModule: true, default: MockTranslations };
});

let store = configureStore([])({});
const open = (path: string) =>
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path={PROTECTED_ROUTES.workflowPage} element={<WorkflowPage />} />
          <Route path={PROTECTED_ROUTES.workflowQuestions} element={<WorkflowPage />} />
          <Route path={PROTECTED_ROUTES.workflowTranslations} element={<WorkflowPage />} />
        </Routes>
      </MemoryRouter>
    </Provider>
  );

describe('WorkflowPage', () => {
  beforeEach(() => {
    store = configureStore([])({});
    mockPush.mockClear();
    (getWorkflowPermissions as jest.Mock).mockResolvedValue({
      data: { entity: { enabled: true }, entityList: ['workflow.view', 'workflow.edit'] }
    });
    // the server's workflow list: Bangladesh's seeded workflow_catalog rows
    (getClinicalWorkflows as jest.Mock).mockResolvedValue({ data: { entityList: SEEDED_ROWS } });
  });

  it('shows the name, what health workers see and the details step', async () => {
    open('/workflows/anc');

    expect(await screen.findByText('Antenatal care')).toBeInTheDocument();
    expect(screen.getByTestId('workflow-shown-as')).toHaveTextContent(/^ANC$/);
    expect(screen.getByTestId('step-details')).toHaveTextContent('details of anc');
  });

  it('gives the breadcrumb its name: Workflows / Antenatal care (UHIS-4043)', async () => {
    open('/workflows/anc/questions');
    await screen.findByText('Antenatal care');

    expect(store.getActions()).toContainEqual(setWorkflowTitle({ key: 'anc', name: 'Antenatal care' }));
  });

  it('gives the breadcrumb no name for a workflow that cannot be opened', async () => {
    (getWorkflowPermissions as jest.Mock).mockResolvedValue({ data: { entity: { enabled: true }, entityList: [] } });
    open('/workflows/anc');
    await screen.findByTestId('no-view-permission');

    expect(store.getActions()).toEqual([]);
  });

  it('goes to the questions step from Next in step 1', async () => {
    open('/workflows/anc');
    await screen.findByText('Antenatal care');

    fireEvent.click(screen.getByText('next'));
    // the summary form is view-only, so ANC has one form and no ?form=
    expect(mockPush).toHaveBeenLastCalledWith('/workflows/anc/questions');
  });

  it('keeps the text being typed when a translation is autosaved', async () => {
    open('/workflows/anc/translations');
    fireEvent.change(await screen.findByLabelText('bangla'), { target: { value: 'শেষ' } });

    fireEvent.click(screen.getByText('autosave'));

    expect(screen.getByLabelText('bangla')).toHaveValue('শেষ');
  });

  it('shows no "shown as" for a registration form', async () => {
    open('/workflows/household-registration');
    await screen.findByText('Household registration');

    expect(screen.queryByTestId('workflow-shown-as')).not.toBeInTheDocument();
  });

  it('marks the current step and goes to the other steps', async () => {
    open('/workflows/anc');
    await screen.findByText('Antenatal care');

    expect(screen.getByText('1. Workflow details')).toHaveAttribute('aria-current', 'step');
    fireEvent.click(screen.getByText('3. Translations'));
    expect(mockPush).toHaveBeenLastCalledWith('/workflows/anc/translations');
    fireEvent.click(screen.getByText('2. Questions'));
    expect(mockPush).toHaveBeenLastCalledWith('/workflows/anc/questions');
  });

  it('offers the forms of a workflow as tabs in the questions step and edits the chosen one', async () => {
    open('/workflows/ncd/questions?form=enrollment');

    expect(await screen.findByTestId('editor')).toHaveTextContent('editing enrollment draft of ncd');
    expect(screen.getByText('2. Questions')).toHaveAttribute('aria-current', 'step');
    expect(screen.getByRole('tab', { name: 'Nurse enrollment' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.queryByRole('tab', { name: 'ncd_summary' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'ncd' }));
    expect(mockPush).toHaveBeenLastCalledWith('/workflows/ncd/questions?form=ncd');
  });

  it("leaves out the workflow's view-only forms: the summary form cannot be opened", async () => {
    open('/workflows/anc/questions?form=rmnch_anc_summary');

    expect(await screen.findByTestId('editor')).toHaveTextContent('editing anc draft of anc');
    expect(screen.queryByRole('tab')).not.toBeInTheDocument();
  });

  it('edits the first form when the form is not given or not one of the workflow, and shows no tabs for one form', async () => {
    open('/workflows/anc/questions?form=nope');
    expect(await screen.findByTestId('editor')).toHaveTextContent('editing anc draft of anc');
  });

  it('opens the question being edited', async () => {
    open('/workflows/cataract/questions');

    fireEvent.click(await screen.findByTestId('editor'));
    expect(await screen.findByTestId('question-rename')).toHaveTextContent('renaming cataract q1');
    // UHIS-4043: the rename opens over the list, which stays on the page
    expect(screen.getByTestId('editor')).toBeInTheDocument();
  });

  it('reads only the version bar again on an autosave of a name, and the list again when the rename closes', async () => {
    open('/workflows/cataract/questions');
    fireEvent.click(await screen.findByTestId('editor'));
    const list = () => screen.getByTestId('editor').getAttribute('data-reload');
    const bar = () => screen.getByTestId('version-bar').getAttribute('data-refresh');
    const [listBefore, barBefore] = [list(), bar()];

    fireEvent.click(screen.getByText('rename autosaved'));
    expect(list()).toBe(listBefore);
    expect(bar()).not.toBe(barBefore);

    fireEvent.click(screen.getByText('rename done'));
    expect(list()).not.toBe(listBefore);
    expect(screen.queryByTestId('question-rename')).not.toBeInTheDocument();
  });

  it('shows no tabs when the workflow has one form', async () => {
    open('/workflows/cataract/questions');

    expect(await screen.findByTestId('editor')).toHaveTextContent('editing cataract draft of cataract');
    expect(screen.queryByRole('tablist')).not.toBeInTheDocument();
  });

  it('says so for a workflow that does not exist', async () => {
    open('/workflows/nope');

    expect(await screen.findByText('This workflow was not found.')).toBeInTheDocument();
    expect(screen.queryByText(/Back to Workflows/)).not.toBeInTheDocument();
  });

  describe('Workflow Builder switch (config.version.enabled)', () => {
    const builder = (enabled: boolean, keys: string[]) =>
      (getWorkflowPermissions as jest.Mock).mockResolvedValue({ data: { entity: { enabled }, entityList: keys } });

    it('while off, no workflow can be opened, whatever the user holds', async () => {
      builder(false, ['workflow.view', 'workflow.edit']);
      open('/workflows/anc/questions?form=anc');

      expect(await screen.findByTestId('no-view-permission')).toHaveTextContent(
        'Workflows are not available right now.'
      );
      expect(screen.queryByTestId('editor')).not.toBeInTheDocument();
    });

    it('when the permissions cannot be read, no workflow can be opened', async () => {
      (getWorkflowPermissions as jest.Mock).mockRejectedValue(new Error('404'));
      open('/workflows/anc/questions?form=anc');

      expect(await screen.findByTestId('no-view-permission')).toBeInTheDocument();
      expect(screen.queryByTestId('editor')).not.toBeInTheDocument();
    });

    it('while on, edits the draft and shows the versions', async () => {
      builder(true, ['workflow.view', 'workflow.edit']);
      open('/workflows/anc/questions?form=anc');

      expect(await screen.findByTestId('editor')).toHaveTextContent('editing anc draft of anc');
      expect(screen.getByTestId('version-bar')).toHaveTextContent('versions of anc');
    });

    it('while on, has no Back to Workflows button: the breadcrumb goes back (UHIS-4043)', async () => {
      builder(true, ['workflow.view']);
      open('/workflows/anc/questions?form=anc');

      await screen.findByTestId('version-bar');
      expect(screen.queryByText(/Back to Workflows/)).not.toBeInTheDocument();
    });

    it('while on, shows the published display name to health workers (UHIS-3821)', async () => {
      builder(true, ['workflow.view']);
      mockLiveName = 'Antenatal care';
      open('/workflows/anc');

      await waitFor(() => expect(screen.getByTestId('workflow-shown-as')).toHaveTextContent(/^Antenatal care$/));
      mockLiveName = '';
    });

    it("while on and no display name is published, shows the app's own name", async () => {
      builder(true, ['workflow.view']);
      open('/workflows/anc');

      await screen.findByTestId('version-bar');
      expect(screen.getByTestId('workflow-shown-as')).toHaveTextContent(/^ANC$/);
    });

    it('while on, hides the workflow ID and roles and keeps the name and what health workers see', async () => {
      builder(true, ['workflow.view']);
      open('/workflows/anc');

      await screen.findByTestId('version-bar');
      expect(screen.getByText('Antenatal care')).toBeInTheDocument();
      expect(screen.queryByTestId('workflow-status')).not.toBeInTheDocument();
      expect(screen.getByText('Shown to health workers as')).toBeInTheDocument();
      expect(screen.getByTestId('workflow-shown-as')).toHaveTextContent(/^ANC$/);
      expect(screen.queryByTestId('workflow-id')).not.toBeInTheDocument();
      expect(screen.queryByTestId('workflow-roles')).not.toBeInTheDocument();
    });

    it('while on, a publish problem link (?edit=) opens that question', async () => {
      builder(true, ['workflow.view', 'workflow.edit']);
      open('/workflows/anc/questions?form=anc&edit=weight');

      expect(await screen.findByTestId('question-rename')).toHaveTextContent('renaming anc weight');
    });

    it('while on, a user without workflow.view cannot open a versioned workflow', async () => {
      builder(true, []);
      open('/workflows/anc');

      expect(await screen.findByTestId('no-view-permission')).toBeInTheDocument();
    });
  });

  it("groups the forms by the server's workflow list, so a country adds or renames a workflow", async () => {
    (getClinicalWorkflows as jest.Mock).mockResolvedValue({
      data: {
        entityList: [
          { key: 'maternal', name: 'Maternal visit', formTypes: ['rmnch_anc_summary', 'anc'], shownAs: null }
        ]
      }
    });
    open('/workflows/maternal/questions');

    expect(await screen.findByTestId('editor')).toHaveTextContent('editing rmnch_anc_summary draft of maternal');
    expect(screen.getByText('Maternal visit')).toBeInTheDocument();
  });

  it("hides the forms the server's list marks view-only", async () => {
    (getClinicalWorkflows as jest.Mock).mockResolvedValue({
      data: {
        entityList: [
          {
            key: 'maternal',
            name: 'Maternal visit',
            formTypes: ['rmnch_anc_summary', 'anc'],
            shownAs: null,
            viewOnlyForms: ['rmnch_anc_summary']
          }
        ]
      }
    });
    open('/workflows/maternal/questions');

    expect(await screen.findByTestId('editor')).toHaveTextContent('editing anc draft of maternal');
  });
});
