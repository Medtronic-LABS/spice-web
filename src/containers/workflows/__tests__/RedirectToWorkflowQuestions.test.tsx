import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';

import RedirectToWorkflowQuestions from '../RedirectToWorkflowQuestions';
import { PROTECTED_ROUTES } from '../../../constants/route';
import { getClinicalWorkflows } from '../../../services/clinicalFormsAPI';

import { SEEDED_ROWS } from '../../../tests/mockData/workflowCatalogConstants';

jest.mock('../../../services/clinicalFormsAPI');

const Where = () => {
  const { pathname, search } = useLocation();
  return <div data-testid='where'>{pathname + search}</div>;
};

const open = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path={PROTECTED_ROUTES.clinicalFormEdit} element={<RedirectToWorkflowQuestions />} />
        <Route path='*' element={<Where />} />
      </Routes>
    </MemoryRouter>
  );

describe('RedirectToWorkflowQuestions', () => {
  beforeEach(() => {
    // the server's workflow list: Bangladesh's seeded workflow_catalog rows
    (getClinicalWorkflows as jest.Mock).mockResolvedValue({ data: { entityList: SEEDED_ROWS } });
  });

  it('sends a saved link to a form to the questions step of its workflow', async () => {
    open('/clinical-forms/rmnch_anc_summary');
    expect(await screen.findByTestId('where')).toHaveTextContent('/workflows/anc/questions?form=rmnch_anc_summary');
  });

  it('sends a link to a form that is in no workflow row to the list', async () => {
    open('/clinical-forms/pncNeonatal');
    expect(await screen.findByTestId('where')).toHaveTextContent('/workflows');
    expect(screen.getByTestId('where')).not.toHaveTextContent('questions');
  });

  it("uses the server's workflow list to find the form's workflow", async () => {
    (getClinicalWorkflows as jest.Mock).mockResolvedValue({
      data: { entityList: [{ key: 'maternal', name: 'Maternal visit', formTypes: ['anc', 'rmnch_anc_summary'] }] }
    });
    open('/clinical-forms/rmnch_anc_summary');
    expect(await screen.findByTestId('where')).toHaveTextContent(
      '/workflows/maternal/questions?form=rmnch_anc_summary'
    );
  });
});
