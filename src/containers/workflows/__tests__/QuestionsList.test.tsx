import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';

import QuestionsList from '../QuestionsList';
import { IVisitTab } from '../workflowRows';
import { loadForm } from '../../../services/workflowVersionsAPI';

jest.mock('../../../services/workflowVersionsAPI', () => ({
  ...jest.requireActual('../../../services/workflowVersionsAPI'),
  loadForm: jest.fn()
}));
jest.mock('../../../utils/toastCenter', () => ({
  __esModule: true,
  default: { success: jest.fn(), error: jest.fn() },
  getErrorToastArgs: (e: Error, a: string, b: string) => [a, b]
}));

const form = {
  time: 1,
  formLayout: [
    { id: 'eye', viewType: 'CardView', title: 'Eye examination', familyOrder: 0 },
    { id: 'referralInformation', viewType: 'CardView', title: 'Referral Information', familyOrder: 1 },
    {
      id: 'cataract',
      family: 'eye',
      viewType: 'SingleSelectionView',
      title: 'Cataract seen?',
      orderId: 1,
      optionsList: [
        { id: 'yes', name: 'Yes' },
        { id: 'no', name: 'No' }
      ],
      condition: [{ targetId: 'side', eq: 'yes', visibility: 'visible' }]
    },
    {
      id: 'side',
      family: 'eye',
      viewType: 'EditText',
      title: 'Which eye',
      hint: 'Left or right',
      orderId: 2,
      visibility: 'gone'
    },
    { id: 'referredTo', family: 'referralInformation', viewType: 'EditText', title: 'Referred to', orderId: 1 }
  ]
};

const renderList = (workflowKey?: string, onEdit = jest.fn(), canEdit = true) =>
  render(
    <QuestionsList
      formType='cataract'
      workflowKey={workflowKey}
      hiddenSections={['referralInformation']}
      reloadKey={0}
      onEdit={onEdit}
      canEdit={canEdit}
    />
  );

describe('QuestionsList', () => {
  beforeEach(() => {
    (loadForm as jest.Mock).mockResolvedValue({ data: { entity: { formInput: JSON.stringify(form) } } });
  });

  it('shows rules, help text and every section with the builder off (Phase 3)', async () => {
    renderList();
    expect(await screen.findByText('Referral Information · 1 question')).toBeInTheDocument();
    expect(screen.getByTestId('question-shown-when')).toBeInTheDocument();
    expect(screen.getByText('Help text')).toBeInTheDocument();
    expect(screen.getByTestId('questions-summary')).toHaveTextContent('3 questions in 2 sections');
  });

  it('hides "Shown when", Help text and the Referral section with the builder on (V1)', async () => {
    renderList('cataract');
    expect(await screen.findByText('Eye examination · 2 questions')).toBeInTheDocument();
    expect(screen.queryByText(/^Referral Information/)).not.toBeInTheDocument();
    expect(screen.queryByText('Referred to')).not.toBeInTheDocument();
    expect(screen.queryByTestId('question-shown-when')).not.toBeInTheDocument();
    expect(screen.queryByText('Help text')).not.toBeInTheDocument();
    expect(screen.getByTestId('questions-summary')).toHaveTextContent('2 questions in 1 section');
  });

  it('shows each section as a card with its questions in the table, and the tags as chips (UHIS-4043)', async () => {
    renderList('cataract');
    await screen.findByText('Eye examination · 2 questions');

    expect(screen.getAllByTestId('question-section')).toHaveLength(1);
    expect(screen.getAllByTestId('question-name').map((n) => n.textContent)).toEqual(['Cataract seen?', 'Which eye']);
    expect(screen.getByTestId('row-side')).toHaveTextContent('Hidden until shown');
    expect(screen.getByTestId('row-cataract')).toHaveTextContent('Controls 1 question');
  });

  it("opens the question's section from the table's Edit icon", async () => {
    const onEdit = jest.fn();
    renderList('cataract', onEdit);
    await screen.findByText('Eye examination · 2 questions');

    fireEvent.click(screen.getAllByTestId('edit-icon')[1]);
    expect(onEdit).toHaveBeenCalledWith('eye', 'side');
  });

  it('has no Edit icon without the right to change a question', async () => {
    renderList('cataract', jest.fn(), false);
    await screen.findByText('Eye examination · 2 questions');

    expect(screen.queryByTestId('edit-icon')).not.toBeInTheDocument();
  });

  it('shows the form tabs it is given at the top of the Questions card', async () => {
    render(
      <QuestionsList
        formType='cataract'
        workflowKey='cataract'
        reloadKey={0}
        onEdit={jest.fn()}
        formTabs={<div data-testid='form-tabs' />}
      />
    );
    expect(await screen.findByTestId('form-tabs')).toBeInTheDocument();
  });

  describe('visit tabs (UHIS-3832)', () => {
    const ncd = {
      formLayout: [
        { id: 'history', viewType: 'CardView', title: 'History', familyOrder: 0 },
        { id: 'meds', viewType: 'CardView', title: 'Medicines', familyOrder: 1 },
        { id: 'smoker', family: 'history', viewType: 'EditText', title: 'Smoker?', orderId: 1, visit: 'FIRST' },
        { id: 'bp', family: 'history', viewType: 'EditText', title: 'Blood pressure', orderId: 2 },
        {
          id: 'taking',
          family: 'meds',
          viewType: 'EditText',
          title: 'Taking medicines?',
          orderId: 1,
          visit: 'FOLLOW_UP'
        }
      ]
    };
    const TABS: IVisitTab[] = [
      { key: 'FIRST', name: 'NCD screening' },
      { key: 'FOLLOW_UP', name: 'NCD follow-up assessment' }
    ];

    const Page = ({ workflowKey = 'ncd', tabs = TABS }: { workflowKey?: string; tabs?: IVisitTab[] }) => {
      const [visit, setVisit] = useState<string | undefined>();
      return (
        <QuestionsList
          formType='ncd'
          workflowKey={workflowKey}
          visitTabs={tabs}
          visit={visit}
          onVisit={setVisit}
          reloadKey={0}
          onEdit={jest.fn()}
        />
      );
    };

    const names = () => screen.getAllByTestId('question-name').map((name) => name.textContent);

    beforeEach(() => {
      (loadForm as jest.Mock).mockResolvedValue({ data: { entity: { formInput: JSON.stringify(ncd) } } });
    });

    it('shows the 1st visit first: its own questions and those of every visit', async () => {
      render(<Page />);
      expect(await screen.findByRole('tab', { name: 'NCD screening' })).toHaveAttribute('aria-selected', 'true');
      expect(names()).toEqual(['Smoker?', 'Blood pressure']);
      expect(screen.queryByText(/^Medicines/)).not.toBeInTheDocument();
      expect(screen.getAllByTestId('question-visit-only')).toHaveLength(1);
      expect(screen.getByTestId('questions-summary')).toHaveTextContent('2 questions in 1 section');
      expect(screen.getByTestId('questions-summary')).toHaveTextContent('is in every tab and has one name');
    });

    it('the follow-up tab leaves out the 1st visit questions', async () => {
      render(<Page />);
      fireEvent.click(await screen.findByRole('tab', { name: 'NCD follow-up assessment' }));
      expect(names()).toEqual(['Blood pressure', 'Taking medicines?']);
      expect(screen.getByTestId('questions-summary')).toHaveTextContent('2 questions in 2 sections');
    });

    it('has no tabs without visit tabs, without marks, or with the builder off', async () => {
      const { unmount } = render(<Page tabs={[]} />);
      expect(await screen.findByText('Taking medicines?')).toBeInTheDocument();
      expect(screen.queryByTestId('visit-tabs')).not.toBeInTheDocument();
      unmount();

      const off = render(<Page workflowKey='' />);
      expect(await screen.findByText('Taking medicines?')).toBeInTheDocument();
      expect(screen.queryByTestId('visit-tabs')).not.toBeInTheDocument();
      off.unmount();

      (loadForm as jest.Mock).mockResolvedValue({ data: { entity: { formInput: JSON.stringify(form) } } });
      render(<Page />);
      expect(await screen.findByText('Cataract seen?')).toBeInTheDocument();
      expect(screen.queryByTestId('visit-tabs')).not.toBeInTheDocument();
    });

    it('has as many tabs as the workflow, in its order; a question of several visits is in each of them', async () => {
      const anc = {
        formLayout: [
          { id: 's', viewType: 'CardView', title: 'Visit', familyOrder: 0 },
          { id: 'height', family: 's', viewType: 'EditText', title: 'Height', orderId: 1, visit: 'V1' },
          { id: 'fundal', family: 's', viewType: 'EditText', title: 'Fundal height', orderId: 2, visit: ['V2', 'V3'] },
          { id: 'bp', family: 's', viewType: 'EditText', title: 'Blood pressure', orderId: 3 }
        ]
      };
      (loadForm as jest.Mock).mockResolvedValue({ data: { entity: { formInput: JSON.stringify(anc) } } });
      const four = [1, 2, 3, 4].map((n) => ({ key: `V${n}`, name: `Contact ${n}` }));
      render(<Page workflowKey='anc' tabs={four} />);

      expect(await screen.findByRole('tab', { name: 'Contact 1' })).toHaveAttribute('aria-selected', 'true');
      expect(screen.getAllByRole('tab').map((t) => t.textContent)).toEqual([
        'Contact 1',
        'Contact 2',
        'Contact 3',
        'Contact 4'
      ]);
      expect(names()).toEqual(['Height', 'Blood pressure']);

      fireEvent.click(screen.getByRole('tab', { name: 'Contact 3' }));
      expect(names()).toEqual(['Fundal height', 'Blood pressure']);
      expect(screen.getByTestId('question-visit-only')).toHaveTextContent('Only on Contact 2, Contact 3');

      fireEvent.click(screen.getByRole('tab', { name: 'Contact 4' }));
      expect(names()).toEqual(['Blood pressure']);
      expect(screen.queryByTestId('question-visit-only')).not.toBeInTheDocument();
    });
  });
});
