import { fireEvent, render, screen, waitFor } from '@testing-library/react';

import DraftEligibilitySection, { lineErrors, summaryOf } from '../DraftEligibilitySection';
import { getWorkflowDraft, saveWorkflowDetailsDraft } from '../../../services/workflowVersionsAPI';
import { DraftSaverProvider } from '../DraftSaver';

jest.mock('../../../services/workflowVersionsAPI', () => ({
  ...jest.requireActual('../../../services/workflowVersionsAPI'),
  getWorkflowDraft: jest.fn(),
  saveWorkflowDetailsDraft: jest.fn()
}));
jest.mock('../../../utils/toastCenter', () => ({
  __esModule: true,
  default: { success: jest.fn(), error: jest.fn() }
}));

const LIVE = { lower: { op: '>=', value: 14 }, upper: { op: '<=', value: 55 } };

const draft = (extra = {}) => ({
  key: 'anc',
  name: 'ANC',
  liveVersion: 3,
  hasDraft: false,
  draftVersion: null,
  changes: [],
  problems: [],
  warnings: [],
  updatedByName: null,
  updatedAt: null,
  forms: [],
  eligibility: LIVE,
  liveEligibility: LIVE,
  eligibilityEditable: true,
  eligibilityGender: 'Female',
  eligibilitySharedWith: 'PNC',
  ...extra
});

const EDIT = ['workflow.view', 'workflow.edit'];

describe('DraftEligibilitySection (UHIS-3822)', () => {
  const onSaved = jest.fn();
  const show = (permissions: string[] = EDIT) =>
    render(
      <DraftSaverProvider>
        <DraftEligibilitySection workflowKey='anc' permissions={permissions} refreshKey={0} onSaved={onSaved} />
      </DraftSaverProvider>
    );

  beforeEach(() => {
    jest.clearAllMocks();
    (getWorkflowDraft as jest.Mock).mockResolvedValue({ data: { entity: draft() } });
  });

  it('shows the criteria as the PRD does, gender locked and the ANC/PNC note', async () => {
    show();

    expect(await screen.findByTestId('eligibility-sentence')).toHaveTextContent(
      'Health workers see this workflow for patients where Gender = Female and Age ≥ 14 years and Age ≤ 55 years.'
    );
    expect(screen.getByTestId('eligibility-gender')).toHaveTextContent('= Female');
    expect(screen.getByTestId('eligibility-shared')).toHaveTextContent('changes it for PNC too');
    expect(screen.getByLabelText('eligibility-lower-years')).toHaveValue(14);
    expect(screen.queryByTestId('eligibility-save')).not.toBeInTheDocument();
  });

  it('autosaves Age ≥ 14 → Age ≥ 15 into the draft with the live version it was based on (AC-02)', async () => {
    (saveWorkflowDetailsDraft as jest.Mock).mockResolvedValue({
      data: { entity: draft({ hasDraft: true, eligibility: { ...LIVE, lower: { op: '>=', value: 15 } } }) }
    });
    show();
    fireEvent.change(await screen.findByLabelText('eligibility-lower-years'), { target: { value: '15' } });

    expect(screen.getByTestId('eligibility-sentence')).toHaveTextContent('Age ≥ 15 years');

    await waitFor(
      () =>
        expect(saveWorkflowDetailsDraft).toHaveBeenCalledWith(
          'anc',
          { eligibility: { lower: { op: '>=', value: 15 }, upper: { op: '<=', value: 55 } } },
          3
        ),
      { timeout: 3000 }
    );
    expect(onSaved).toHaveBeenCalled();
  });

  it('has Inclusion and Exclusion tabs; Exclusion is empty and an unsaved age survives switching (PRD V1 UC-02)', async () => {
    (saveWorkflowDetailsDraft as jest.Mock).mockReturnValue(new Promise(() => undefined));
    show();
    fireEvent.change(await screen.findByLabelText('eligibility-lower-years'), { target: { value: '15' } });

    fireEvent.click(screen.getByRole('tab', { name: 'Exclusion' }));
    expect(screen.getByTestId('eligibility-exclusion')).toHaveTextContent('no exclusion criteria');
    expect(screen.queryByLabelText('eligibility-lower-years')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Inclusion' }));
    expect(screen.getByLabelText('eligibility-lower-years')).toHaveValue(15);
  });

  it('offers ≥ or > on the first line and ≤ or < on the second, as symbols (Selva, UHIS-3822: no =, ≠ or between in V1)', async () => {
    show();

    // UHIS-4043: the operator is the shared SelectInput; its options show once its menu is open
    const optionsOf = (label: string) => {
      fireEvent.keyDown(screen.getByLabelText(label), { key: 'ArrowDown' });
      const shown = screen.getAllByRole('option').map((o) => o.textContent);
      fireEvent.keyDown(screen.getByLabelText(label), { key: 'Escape' });
      return shown;
    };
    await screen.findByLabelText('First age criterion operator');
    expect(optionsOf('First age criterion operator')).toEqual(['≥', '>']);
    expect(optionsOf('Second age criterion operator')).toEqual(['≤', '<']);
  });

  it('changes the operator from the menu and autosaves it (UHIS-4043)', async () => {
    (saveWorkflowDetailsDraft as jest.Mock).mockResolvedValue({ data: { entity: draft() } });
    show();

    fireEvent.keyDown(await screen.findByLabelText('First age criterion operator'), { key: 'ArrowDown' });
    fireEvent.click(screen.getByRole('option', { name: '>' }));
    expect(screen.getByTestId('eligibility-sentence')).toHaveTextContent('Age > 14 years');
  });

  it('shows a missing value and a first value that is not smaller (PRD V2, V3)', async () => {
    show();
    fireEvent.change(await screen.findByLabelText('eligibility-lower-years'), { target: { value: '' } });
    expect(screen.getByText('Complete every eligibility criterion.')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('eligibility-lower-years'), { target: { value: '60' } });
    expect(screen.getByText('The first value must be smaller.')).toBeInTheDocument();
  });

  it('saves a missing age into the draft with its warning (UHIS-3852 VR-2)', async () => {
    const half = { ...LIVE, lower: { op: '>=', value: null } };
    (saveWorkflowDetailsDraft as jest.Mock).mockResolvedValue({
      data: { entity: draft({ hasDraft: true, eligibility: half }) }
    });
    show();
    fireEvent.change(await screen.findByLabelText('eligibility-lower-years'), { target: { value: '' } });

    await waitFor(() => expect(saveWorkflowDetailsDraft).toHaveBeenCalledWith('anc', { eligibility: half }, 3), {
      timeout: 3000
    });
    expect(screen.getByText('Complete every eligibility criterion.')).toBeInTheDocument();
  });

  it('a user without workflow.edit sees the criteria but cannot change them', async () => {
    show(['workflow.view', 'workflow.translate']);

    expect(await screen.findByLabelText('eligibility-lower-years')).toBeDisabled();
    expect(screen.queryByTestId('eligibility-save')).not.toBeInTheDocument();
  });

  it('says when a workflow has no ages V1 can change', async () => {
    (getWorkflowDraft as jest.Mock).mockResolvedValue({ data: { entity: draft({ eligibilityEditable: false }) } });
    show();

    expect(await screen.findByText(/Not editable in V1/)).toBeInTheDocument();
  });

  it('autosaves and shows the server message when saving fails', async () => {
    (saveWorkflowDetailsDraft as jest.Mock).mockRejectedValue({
      response: { data: { errors: [{ message: 'The eligibility of ANC was changed elsewhere.' }] } }
    });
    show();
    fireEvent.change(await screen.findByLabelText('eligibility-lower-years'), { target: { value: '15' } });

    await waitFor(
      () =>
        expect(screen.getByTestId('autosave-status')).toHaveTextContent(
          'Not saved: The eligibility of ANC was changed elsewhere.'
        ),
      { timeout: 3000 }
    );
  });

  it('checks ≤ and < the way the server stores them', () => {
    expect(lineErrors({ lower: { op: '>=', value: 55 }, upper: { op: '<=', value: 55 } })).toEqual({});
    expect(lineErrors({ lower: { op: '>=', value: 55 }, upper: { op: '<', value: 55 } })).toEqual({
      upper: 'The first value must be smaller.'
    });
    expect(summaryOf(null, { lower: { op: '>=', value: 18 } })).toBe(
      'Health workers see this workflow for patients where Age ≥ 18 years.'
    );
  });
});
