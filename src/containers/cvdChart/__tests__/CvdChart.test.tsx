import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';

import CvdChart from '../CvdChart';
import { getCvdCharts, saveCvdChart } from '../../../services/cvdChartAPI';

jest.mock('../../../services/cvdChartAPI');
jest.mock('../../../utils/toastCenter', () => ({
  __esModule: true,
  default: { success: jest.fn(), error: jest.fn() },
  getErrorToastArgs: jest.fn(() => ['x', 'y'])
}));
jest.mock('../../../store/user/selectors', () => ({ roleSelector: jest.fn() }));

const { roleSelector } = jest.requireMock('../../../store/user/selectors');

const rows = () => [
  {
    id: 7,
    countryId: null,
    chart: {
      non_lab: [
        {
          age: '40-44',
          gender: 'Male',
          is_smoker: false,
          risk_factors: [
            { bmi: '<20', sbp: '<120', risk_level: 'Low risk', risk_score: '3' },
            { bmi: '<20', sbp: '>=180', risk_level: 'High risk', risk_score: '24' }
          ]
        },
        {
          age: '40-44',
          gender: 'Female',
          is_smoker: true,
          risk_factors: [{ bmi: '<20', sbp: '<120', risk_level: 'Low risk', risk_score: '5' }]
        }
      ]
    }
  }
];

const renderScreen = () =>
  render(
    <Provider store={configureStore({ reducer: (s = {}) => s })}>
      <CvdChart />
    </Provider>
  );

describe('CvdChart', () => {
  beforeEach(() => {
    roleSelector.mockReturnValue('SUPER_ADMIN');
    (getCvdCharts as jest.Mock).mockResolvedValue({ data: { entityList: rows() } });
    (saveCvdChart as jest.Mock).mockResolvedValue({ data: { entity: { chart: rows()[0].chart } } });
  });

  it('shows the first entry as a grid of scores and levels, with no changes yet', async () => {
    renderScreen();
    expect(await screen.findByLabelText('Score for BMI <20, SBP >=180')).toHaveValue('24');
    expect(screen.getByLabelText('Risk level for BMI <20, SBP <120')).toHaveValue('Low risk');
    expect(screen.getByText('No changes')).toBeInTheDocument();
    expect(screen.getByText('Save')).toBeDisabled();
  });

  it('lists a change as current to edited, and saves the whole chart', async () => {
    renderScreen();
    fireEvent.change(await screen.findByLabelText('Score for BMI <20, SBP >=180'), { target: { value: '30' } });

    expect(screen.getByText('1 change(s), current to edited')).toBeInTheDocument();
    expect(screen.getByText(/score 24 to 30/)).toBeInTheDocument();
    fireEvent.click(screen.getByText('Save'));

    await waitFor(() => expect(saveCvdChart).toHaveBeenCalledTimes(1));
    const [id, chart] = (saveCvdChart as jest.Mock).mock.calls[0];
    expect(id).toBe(7);
    expect(chart.non_lab[0].risk_factors[1].risk_score).toBe(30);
    expect(chart.non_lab[1].risk_factors[0].risk_score).toBe('5');
  });

  it('switches entry and discards changes', async () => {
    renderScreen();
    fireEvent.change(await screen.findByLabelText('Score for BMI <20, SBP >=180'), { target: { value: '30' } });
    fireEvent.click(screen.getByText('Discard changes'));
    expect(screen.getByLabelText('Score for BMI <20, SBP >=180')).toHaveValue('24');

    fireEvent.change(screen.getByLabelText('Age, gender and smoking'), { target: { value: '1' } });
    expect(screen.getByLabelText('Score for BMI <20, SBP <120')).toHaveValue('5');
  });

  it('shows nothing to a role that may not edit', async () => {
    roleSelector.mockReturnValue('SK');
    const { container } = renderScreen();
    await waitFor(() => expect(getCvdCharts).toHaveBeenCalled());
    expect(container).toBeEmptyDOMElement();
  });
});
