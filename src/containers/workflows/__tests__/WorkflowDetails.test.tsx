import { fireEvent, render, screen, waitFor } from '@testing-library/react';

import WorkflowDetails from '../WorkflowDetails';
import { DraftSaverProvider } from '../DraftSaver';
import toastCenter from '../../../utils/toastCenter';
import { buildRows } from '../workflowRows';
import { SEEDED_ROWS } from '../../../tests/mockData/workflowCatalogConstants';
import {
  getAllWorkflows,
  getWorkflowRules,
  putConditions,
  putWorkflowRules
} from '../../../services/workflowSettingsAPI';

jest.mock('../../../services/workflowSettingsAPI');
jest.mock('../DisplayNameSection', () => ({ __esModule: true, default: () => <div data-testid='display-name' /> }));
jest.mock('../DraftEligibilitySection', () => ({
  __esModule: true,
  default: ({ workflowKey }: any) => <div data-testid='draft-eligibility'>draft eligibility of {workflowKey}</div>
}));
jest.mock('../../../utils/toastCenter', () => ({
  __esModule: true,
  default: { success: jest.fn(), error: jest.fn() },
  getErrorToastArgs: jest.fn(() => ['x', 'y'])
}));

const forms = [
  {
    id: 1,
    formType: 'household_registration',
    workflowName: null,
    fieldCount: 5,
    tileRoles: [],
    lastEditedAt: null,
    workflowActive: null
  },
  {
    id: 2,
    formType: 'anc',
    workflowName: 'rmnch',
    fieldCount: 30,
    tileRoles: ['SK'],
    lastEditedAt: null,
    workflowActive: true
  },
  {
    id: 3,
    formType: 'pncChild',
    workflowName: 'rmnch',
    fieldCount: 14,
    tileRoles: ['SK'],
    lastEditedAt: null,
    workflowActive: true
  }
];
const rowOf = (key: string) => buildRows(forms as any, SEEDED_ROWS).find((r) => r.key === key)!;

const workflows = () => ({
  data: [
    {
      id: 4,
      name: 'RMNCH',
      workflowName: 'rmnch',
      active: true,
      appTypes: ['COMMUNITY'],
      conditions: [
        { gender: 'female', maxAge: 25, minAge: 0, subModule: 'childhoodVisit', moduleType: 'assessment' },
        { gender: 'female', maxAge: 661, minAge: 168, moduleType: 'assessment' }
      ]
    }
  ]
});

const rulesDoc = () => ({
  data: {
    entityList: [
      {
        workflow: 'rmnch',
        rules: {},
        defaults: {
          ancRevisitDays: { normal: 15, highRisk: 1 },
          childVisitSchedule: [{ fromMonth: 0, toMonth: 4, nextAtMonth: 5 }],
          postnatalWindowDays: 42,
          overdueGraceDays: 45
        }
      }
    ]
  }
});

describe('WorkflowDetails', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (getAllWorkflows as jest.Mock).mockResolvedValue(workflows());
    (getWorkflowRules as jest.Mock).mockResolvedValue(rulesDoc());
    (putConditions as jest.Mock).mockResolvedValue({});
    (putWorkflowRules as jest.Mock).mockResolvedValue({});
  });

  it('shows About, Eligibility for the row, Follow-up for the row and the built-in rules', async () => {
    render(<WorkflowDetails row={rowOf('anc')} onNext={jest.fn()} />);

    expect(await screen.findByTestId('eligibility-sentence')).toHaveTextContent('Women and girls');
    expect(screen.getByTestId('about')).toHaveTextContent('Antenatal care');
    expect(screen.getByTestId('about')).toHaveTextContent('Shasthya Kormi (SK)');
    expect(await screen.findByLabelText('ANC: days before the ANC menu opens again')).toHaveValue('15');
    expect(screen.queryByText(/Next child visit/)).not.toBeInTheDocument();
    expect(screen.getByTestId('built-in-rules')).toHaveTextContent('ANC opens for a woman whose pregnancy is active');
  });

  it("saves only what changed, with the workflow's full rule list and the full set of visit rules", async () => {
    render(<WorkflowDetails row={rowOf('anc')} onNext={jest.fn()} />);
    await screen.findByLabelText('ANC: days before the ANC menu opens again');
    expect(screen.getByText('Save details')).toBeDisabled();

    fireEvent.change(screen.getByLabelText('Max age of rule 1'), { target: { value: '600' } });
    fireEvent.click(screen.getByText('Save details'));

    await waitFor(() => expect(putConditions).toHaveBeenCalledTimes(1));
    const [id, sent] = (putConditions as jest.Mock).mock.calls[0];
    expect(id).toBe(4);
    expect(sent).toHaveLength(2);
    expect(sent[1]).toMatchObject({ maxAge: 600, minAge: 168 });
    expect(sent[0].subModule).toBe('childhoodVisit');
    expect(putWorkflowRules).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText('ANC: the same wait after a high-risk visit'), { target: { value: '2' } });
    fireEvent.click(screen.getByText('Save details'));

    await waitFor(() => expect(putWorkflowRules).toHaveBeenCalledTimes(1));
    expect(putConditions).toHaveBeenCalledTimes(1);
    const [slug, rules] = (putWorkflowRules as jest.Mock).mock.calls[0];
    expect(slug).toBe('rmnch');
    expect(rules.ancRevisitDays).toEqual({ normal: 15, highRisk: 2 });
    expect(rules.childVisitSchedule).toHaveLength(1);
    expect(rules.postnatalWindowDays).toBe(42);
  });

  it('puts the original values back on Discard changes', async () => {
    render(<WorkflowDetails row={rowOf('anc')} onNext={jest.fn()} />);
    const input = await screen.findByLabelText('ANC: days before the ANC menu opens again');

    fireEvent.change(input, { target: { value: '30' } });
    expect(input).toHaveValue('30');
    fireEvent.click(screen.getByText('Discard changes'));

    expect(screen.getByLabelText('ANC: days before the ANC menu opens again')).toHaveValue('15');
    expect(putWorkflowRules).not.toHaveBeenCalled();
  });

  it('goes to the questions step on Next', async () => {
    const onNext = jest.fn();
    render(<WorkflowDetails row={rowOf('anc')} onNext={onNext} />);
    await screen.findByLabelText('ANC: days before the ANC menu opens again');

    fireEvent.click(screen.getByText('Next: questions ›'));
    expect(onNext).toHaveBeenCalled();
  });

  it('with the builder on, edits eligibility in the draft and never loads or saves the live rules (UHIS-3822)', async () => {
    render(<WorkflowDetails row={rowOf('anc')} onNext={jest.fn()} workflowKey='anc' permissions={['workflow.edit']} />);

    expect(screen.getByTestId('draft-eligibility')).toHaveTextContent('draft eligibility of anc');
    expect(getAllWorkflows).not.toHaveBeenCalled();
    expect(putConditions).not.toHaveBeenCalled();
  });

  it('with the builder on, does not show the follow-up schedule or a live save (PRD V1 out of scope 7)', async () => {
    render(<WorkflowDetails row={rowOf('anc')} onNext={jest.fn()} workflowKey='anc' permissions={['workflow.edit']} />);

    expect(screen.getByTestId('draft-eligibility')).toBeInTheDocument();
    expect(screen.queryByLabelText('ANC: days before the ANC menu opens again')).not.toBeInTheDocument();
    expect(putWorkflowRules).not.toHaveBeenCalled();
    expect(screen.getByText('Next: questions ›')).toBeInTheDocument();
  });

  it('with the builder on, Save details saves the draft, says "Details saved." and goes to Step 2 (UC-02 step 6)', async () => {
    const onNext = jest.fn();
    const onDraftSaved = jest.fn();
    render(
      <DraftSaverProvider>
        <WorkflowDetails
          row={rowOf('anc')}
          onNext={onNext}
          onDraftSaved={onDraftSaved}
          workflowKey='anc'
          permissions={['workflow.edit']}
        />
      </DraftSaverProvider>
    );

    fireEvent.click(screen.getByText('Save details'));

    await waitFor(() => expect(onNext).toHaveBeenCalled());
    expect(toastCenter.success).toHaveBeenCalledWith('Details saved.', expect.any(String));
    expect(onDraftSaved).toHaveBeenCalled();
    expect(putConditions).not.toHaveBeenCalled();
  });

  it('with the builder on, Discard changes goes to Step 2 without saving (UC-02 6.2)', () => {
    const onNext = jest.fn();
    render(<WorkflowDetails row={rowOf('anc')} onNext={onNext} workflowKey='anc' permissions={['workflow.edit']} />);

    fireEvent.click(screen.getByText('Discard changes'));

    expect(onNext).toHaveBeenCalled();
    expect(toastCenter.success).not.toHaveBeenCalled();
  });

  it('with the builder on, a user without workflow.edit has no Save details or Discard changes', () => {
    render(<WorkflowDetails row={rowOf('anc')} onNext={jest.fn()} workflowKey='anc' permissions={['workflow.view']} />);

    expect(screen.queryByText('Save details')).not.toBeInTheDocument();
    expect(screen.queryByText('Discard changes')).not.toBeInTheDocument();
  });

  it('with the builder on, hides the workflow ID, roles and frequency (PRD V1: hidden in V1)', () => {
    render(<WorkflowDetails row={rowOf('anc')} onNext={jest.fn()} workflowKey='anc' permissions={['workflow.edit']} />);

    expect(screen.getByTestId('about')).toHaveTextContent('Antenatal care');
    expect(screen.queryByTestId('about-workflow-id')).not.toBeInTheDocument();
    expect(screen.queryByTestId('about-roles')).not.toBeInTheDocument();
    expect(screen.queryByTestId('about-frequency')).not.toBeInTheDocument();
  });

  it("with the builder on, lists the app's rules read-only with their day counts (PRD V1 AC-04)", async () => {
    const doc = rulesDoc();
    doc.data.entityList.push({ workflow: 'pwProfile', rules: {}, defaults: { lmpThresholdDays: 42 } } as any);
    (getWorkflowRules as jest.Mock).mockResolvedValue(doc);
    render(<WorkflowDetails row={rowOf('anc')} onNext={jest.fn()} workflowKey='anc' permissions={['workflow.edit']} />);

    const rules = await screen.findByTestId('app-rules');
    expect(rules).toHaveTextContent('Hidden for 15 days after an ANC visit, or 1 day if that visit was high-risk.');
    expect(rules.querySelector('input, select, button')).toBeNull();
    expect(screen.queryByTestId('built-in-rules')).not.toBeInTheDocument();
  });

  it('with the builder on, says so when the rules cannot be read, and guesses no numbers', async () => {
    (getWorkflowRules as jest.Mock).mockRejectedValue(new Error('down'));
    render(<WorkflowDetails row={rowOf('anc')} onNext={jest.fn()} workflowKey='anc' permissions={['workflow.edit']} />);

    expect(await screen.findByTestId('app-rules')).toHaveTextContent('could not be loaded');
    expect(screen.queryByText(/15 days/)).not.toBeInTheDocument();
  });

  it('shows a registration form as not set, with nothing to load', async () => {
    render(<WorkflowDetails row={rowOf('household-registration')} onNext={jest.fn()} />);

    expect(screen.getByTestId('eligibility')).toHaveTextContent('Not set');
    expect(screen.getByTestId('about')).toHaveTextContent('Not set');
    expect(screen.getByTestId('about')).toHaveTextContent('Not shown as a tile');
    expect(screen.getByTestId('built-in-rules')).toHaveTextContent('No other built-in rules are documented');
    expect(getAllWorkflows).not.toHaveBeenCalled();
    expect(getWorkflowRules).not.toHaveBeenCalled();
  });
});
