import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

import RedirectToWorkflows from '../RedirectToWorkflows';
import { PROTECTED_ROUTES } from '../../../constants/route';

describe('RedirectToWorkflows', () => {
  it('sends a saved link to the old Clinical Forms list to the Workflows list', () => {
    render(
      <MemoryRouter initialEntries={[PROTECTED_ROUTES.clinicalForms]}>
        <Routes>
          <Route path={PROTECTED_ROUTES.clinicalForms} element={<RedirectToWorkflows />} />
          <Route path={PROTECTED_ROUTES.workflows} element={<div>workflows list</div>} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText('workflows list')).toBeInTheDocument();
  });
});
