import { render, screen, waitFor } from '@testing-library/react';
import ClinicalFormEditor from '../ClinicalFormEditor';
import { getClinicalForm, saveClinicalForm } from '../../../services/clinicalFormsAPI';
import toastCenter from '../../../utils/toastCenter';

const mockPush = jest.fn();
let mockRole = 'SUPER_ADMIN';
let mockAccordianProps: any;

jest.mock('react-redux', () => ({ useSelector: () => mockRole }));
jest.mock('react-router-dom', () => ({ useParams: () => ({ form: 'anc' }) }));
jest.mock('../../../utils/routerCompat', () => ({ useHistoryCompat: () => ({ push: mockPush }) }));
jest.mock('../../../services/clinicalFormsAPI');
jest.mock('../../../utils/toastCenter', () => ({
  __esModule: true,
  default: { error: jest.fn(), success: jest.fn() },
  getErrorToastArgs: (_e: unknown, title: string, message: string) => [title, message]
}));
jest.mock('../../../components/loader/Loader', () => () => <div data-testid='loader' />);
jest.mock('../../../components/button/IconButton', () => () => <button type='button'>Edit family order</button>);
jest.mock('../../../components/formBuilder/components/reorder/ReorderView', () => () => <div />);
jest.mock('../../../components/formBuilder/components/accordian/AccordianView', () => (props: any) => {
  mockAccordianProps = props;
  return <div data-testid='accordian' />;
});

const layout = [
  { id: 'general', viewType: 'CardView', title: 'General', familyOrder: 0 },
  { id: 'weight', viewType: 'EditText', family: 'general', title: 'Weight', titleCulture: 'ওজন', orderId: 0 },
  { id: 'height', viewType: 'EditText', family: 'general', title: 'Height', orderId: 1 }
];

describe('ClinicalFormEditor', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockRole = 'SUPER_ADMIN';
    (getClinicalForm as jest.Mock).mockResolvedValue({
      data: { entity: { formType: 'anc', formInput: JSON.stringify({ time: 1, formLayout: layout }) } }
    });
    (saveClinicalForm as jest.Mock).mockResolvedValue({ data: {} });
  });

  it('loads the form into the builder in the existing-fields-only mode', async () => {
    render(<ClinicalFormEditor />);
    expect(await screen.findByTestId('accordian')).toBeInTheDocument();
    expect(getClinicalForm).toHaveBeenCalledWith('anc');
    expect(mockAccordianProps.addNewFieldDisabled).toBe(true);
    expect(mockAccordianProps.isFieldNameChangable).toBe(false);
    expect(mockAccordianProps.isCustomizationForm).toBe(true);
    expect(Object.keys(mockAccordianProps.formMeta.general)).toEqual(['general', 'weight', 'height']);
  });

  it('saves every field once, with the Bangla text, and goes back to the list', async () => {
    render(<ClinicalFormEditor />);
    await screen.findByTestId('accordian');
    mockAccordianProps.onSubmit(mockAccordianProps.formMeta);

    await waitFor(() => expect(saveClinicalForm).toHaveBeenCalled());
    const [formType, payload] = (saveClinicalForm as jest.Mock).mock.calls[0];
    expect(formType).toBe('anc');
    const saved = JSON.parse(payload);
    expect(typeof saved.time).toBe('number');
    expect(saved.formLayout.map((f: any) => f.id).sort()).toEqual(['general', 'height', 'weight']);
    expect(saved.formLayout.find((f: any) => f.id === 'weight').titleCulture).toBe('ওজন');
    await waitFor(() => expect(mockPush).toHaveBeenCalledWith('/workflows'));
    expect(toastCenter.success).toHaveBeenCalled();
  });

  it('opens the first section so the fields of the form are in view', async () => {
    render(<ClinicalFormEditor />);
    await screen.findByTestId('accordian');

    expect(Object.values(mockAccordianProps.collapsedGroup)[0]).toBe(true);
    expect(Object.values(mockAccordianProps.collapsedGroup).slice(1).every((open) => open === false)).toBe(true);
  });

  // UHIS-3423: the workflow page embeds the editor for the form of its current tab.
  it('edits the form it is given and calls onDone, not the router, after a save', async () => {
    const onDone = jest.fn();
    render(<ClinicalFormEditor formType='cataract' onDone={onDone} />);
    await screen.findByTestId('accordian');
    mockAccordianProps.onSubmit(mockAccordianProps.formMeta);

    await waitFor(() => expect(onDone).toHaveBeenCalledTimes(1));
    expect((getClinicalForm as jest.Mock).mock.calls[0][0]).toBe('cataract');
    expect((saveClinicalForm as jest.Mock).mock.calls[0][0]).toBe('cataract');
    expect(mockPush).not.toHaveBeenCalled();
  });

  it('shows the error and stays on the page when the server refuses the save', async () => {
    (saveClinicalForm as jest.Mock).mockRejectedValue(new Error('Fields cannot be added or removed here'));
    render(<ClinicalFormEditor />);
    await screen.findByTestId('accordian');
    mockAccordianProps.onSubmit(mockAccordianProps.formMeta);

    await waitFor(() => expect(toastCenter.error).toHaveBeenCalled());
    expect(mockPush).not.toHaveBeenCalled();
  });

  it('shows an error when the form cannot be loaded and nothing to other roles', async () => {
    (getClinicalForm as jest.Mock).mockRejectedValue(new Error('boom'));
    const { unmount } = render(<ClinicalFormEditor />);
    await waitFor(() => expect(toastCenter.error).toHaveBeenCalled());
    unmount();
    mockRole = 'HEALTH_FACILITY_ADMIN';
    const { container } = render(<ClinicalFormEditor />);
    expect(container).toBeEmptyDOMElement();
  });
});
