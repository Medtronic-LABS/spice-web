import { fireEvent, render, screen, waitFor } from '@testing-library/react';

import QuestionRename from '../QuestionRename';
import { loadForm, saveForm } from '../../../services/workflowVersionsAPI';
import toastCenter from '../../../utils/toastCenter';

jest.mock('../../../services/workflowVersionsAPI', () => ({
  ...jest.requireActual('../../../services/workflowVersionsAPI'),
  loadForm: jest.fn(),
  saveForm: jest.fn()
}));
jest.mock('../../../utils/toastCenter', () => ({
  __esModule: true,
  default: { success: jest.fn(), error: jest.fn() },
  getErrorToastArgs: (e: Error, a: string, b: string) => [a, b]
}));

const form = {
  time: 1,
  formLayout: [
    { id: 'sec', viewType: 'CardView', title: 'Section' },
    {
      id: 'bp',
      family: 'sec',
      viewType: 'EditText',
      title: 'Blood pressure',
      titleCulture: 'রক্তচাপ',
      isMandatory: true,
      condition: [{ targetId: 'x', visibility: 'visible' }]
    },
    { id: 'note', family: 'sec', viewType: 'InformationLabel', title: 'Refer at once' }
  ]
};

const EDIT = ['workflow.view', 'workflow.edit'];
const TRANSLATE = ['workflow.view', 'workflow.translate'];

describe('QuestionRename (PRD V1: only the question name changes)', () => {
  const onDone = jest.fn();
  const show = (permissions: string[], fieldId = 'bp') =>
    render(
      <QuestionRename
        workflowKey='anc'
        formType='anc'
        fieldId={fieldId}
        permissions={permissions}
        onDone={onDone}
        languageCode='bn'
        languageName='Bangla'
      />
    );

  beforeEach(() => {
    jest.clearAllMocks();
    (loadForm as jest.Mock).mockResolvedValue({ data: { entity: { formInput: JSON.stringify(form) } } });
    (saveForm as jest.Mock).mockResolvedValue({});
  });

  it('shows the names to edit and the rest of the question read-only', async () => {
    show(EDIT);

    expect(await screen.findByLabelText(/Display name \(English\)/)).toHaveValue('Blood pressure');
    expect(screen.getByLabelText(/Display name \(Bangla\)/)).toHaveValue('রক্তচাপ');
    expect(screen.getByTestId('question-fact-Type')).toHaveTextContent('Text');
    expect(screen.getByTestId('question-fact-Section')).toHaveTextContent('Section');
    expect(screen.getByText('Yes')).toBeInTheDocument();
    expect(screen.getByText('Save to draft')).toBeDisabled();
    expect(screen.queryByText('Edit family order')).not.toBeInTheDocument();
  });

  it('opens in the shared modal and closes on Cancel without saving (UHIS-4043)', async () => {
    show(EDIT);

    const body = await screen.findByTestId('question-rename');
    expect(screen.getByTestId('modal-title')).toHaveTextContent('Edit display name');
    expect(screen.getByTestId('modal-form')).toContainElement(body);
    fireEvent.click(screen.getByText('Cancel'));
    expect(onDone).toHaveBeenCalled();
    expect(saveForm).not.toHaveBeenCalled();
  });

  it('saves only the new name into the draft and keeps everything else of the question', async () => {
    show(EDIT);
    fireEvent.change(await screen.findByLabelText(/Display name \(English\)/), { target: { value: 'BP reading' } });
    fireEvent.click(screen.getByText('Save to draft'));

    await waitFor(() => expect(saveForm).toHaveBeenCalled());
    const [key, formType, input] = (saveForm as jest.Mock).mock.calls[0];
    expect([key, formType]).toEqual(['anc', 'anc']);
    const saved = JSON.parse(input);
    expect(saved.formLayout[1]).toEqual({ ...form.formLayout[1], title: 'BP reading' });
    expect(saved.formLayout[0]).toEqual(form.formLayout[0]);
    expect(onDone).toHaveBeenCalled();
    expect(toastCenter.success).toHaveBeenCalled();
  });

  it('removes the Bangla name when it is cleared, so the app shows English', async () => {
    show(EDIT);
    fireEvent.change(await screen.findByLabelText(/Display name \(Bangla\)/), { target: { value: '' } });
    fireEvent.click(screen.getByText('Save to draft'));

    await waitFor(() => expect(saveForm).toHaveBeenCalled());
    expect(JSON.parse((saveForm as jest.Mock).mock.calls[0][2]).formLayout[1].titleCulture).toBeUndefined();
  });

  it('saves an empty or too long name with its warning; only Publish is blocked (UHIS-3852 VR-4)', async () => {
    show(EDIT);
    const english = await screen.findByLabelText(/Display name \(English\)/);
    fireEvent.change(english, { target: { value: 'a'.repeat(301) } });
    expect(screen.getByText('Use 300 characters or fewer.')).toBeInTheDocument();
    expect(screen.getByText('Save to draft')).not.toBeDisabled();

    fireEvent.change(english, { target: { value: '' } });
    expect(screen.getByText('Add a display name.')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Save to draft'));
    await waitFor(() => expect(saveForm).toHaveBeenCalled());
    expect(JSON.parse((saveForm as jest.Mock).mock.calls[0][2]).formLayout[1].title).toBe('');
  });

  it('allows up to 1000 characters for an information text', async () => {
    show(EDIT, 'note');
    const english = await screen.findByLabelText(/Display name \(English\)/);
    fireEvent.change(english, { target: { value: 'a'.repeat(1000) } });
    expect(screen.getByText('Save to draft')).not.toBeDisabled();
    fireEvent.change(english, { target: { value: 'a'.repeat(1001) } });
    expect(screen.getByText('Use 1000 characters or fewer.')).toBeInTheDocument();
  });

  it('lets a translator change the Bangla name only', async () => {
    show(TRANSLATE);

    expect(await screen.findByLabelText(/Display name \(English\)/)).toBeDisabled();
    expect(screen.getByLabelText(/Display name \(Bangla\)/)).not.toBeDisabled();
  });

  it('says so when the question is not in the form', async () => {
    show(EDIT, 'missing');

    expect(await screen.findByText('This question is not in the form.')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Back'));
    expect(onDone).toHaveBeenCalled();
  });
});
