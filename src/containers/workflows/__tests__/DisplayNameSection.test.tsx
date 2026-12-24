import { fireEvent, render, screen, waitFor } from '@testing-library/react';

import DisplayNameSection from '../DisplayNameSection';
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

// the server sends the app's own tile name for a workflow whose display name was never set
const APP_NAME = { en: 'ANC', bn: 'এএনসি সেবা' };

const draft = (displayName: Record<string, string> = APP_NAME, extra = {}) => ({
  key: 'anc',
  name: 'Antenatal care',
  liveVersion: 3,
  hasDraft: false,
  draftVersion: null,
  changes: [],
  problems: [],
  warnings: [],
  updatedByName: null,
  updatedAt: null,
  forms: [],
  displayName,
  liveDisplayName: APP_NAME,
  displayNameEditable: true,
  // the server's second language, from its culture table
  languageCode: 'bn',
  languageName: 'Bangla',
  ...extra
});

const EDIT = ['workflow.view', 'workflow.edit'];
const TRANSLATE = ['workflow.view', 'workflow.translate'];

describe('DisplayNameSection (UHIS-3821)', () => {
  const onSaved = jest.fn();
  const show = (permissions: string[]) =>
    render(
      <DraftSaverProvider>
        <DisplayNameSection
          workflowKey='anc'
          appName='ANC'
          permissions={permissions}
          refreshKey={0}
          onSaved={onSaved}
        />
      </DraftSaverProvider>
    );

  beforeEach(() => {
    jest.clearAllMocks();
    (getWorkflowDraft as jest.Mock).mockResolvedValue({ data: { entity: draft() } });
  });

  it('starts with the name the app shows and no longer offers to leave it blank', async () => {
    show(EDIT);

    const english = await screen.findByTestId('display-name-en');
    expect(english).toHaveValue('ANC');
    expect(screen.getByTestId('display-name-bn')).toHaveValue('এএনসি সেবা');
    expect(screen.queryByText(/Leave it blank/)).not.toBeInTheDocument();
    expect(screen.queryByTestId('display-name-save')).not.toBeInTheDocument();
  });

  it('an empty Bangla box says the phone shows the English name', async () => {
    show(EDIT);

    fireEvent.change(await screen.findByTestId('display-name-bn'), { target: { value: '' } });
    fireEvent.change(screen.getByTestId('display-name-en'), { target: { value: 'Antenatal care' } });
    expect(screen.getByTestId('display-name-bn')).toHaveAttribute('placeholder', 'Antenatal care (the English name)');
  });

  it('does not autosave an empty English name and says to add one (Selva, UHIS-3821)', async () => {
    show(EDIT);
    fireEvent.change(await screen.findByTestId('display-name-en'), { target: { value: '  ' } });

    expect(screen.getByText('Add a display name.')).toBeInTheDocument();
    // UHIS-4043: the shared TextInput marks the field in error on its wrapper
    expect(screen.getByTestId('display-name-en').closest('[data-testid="text-input"]')).toHaveClass('danger');
    await new Promise((resolve) => setTimeout(resolve, 2000));
    expect(saveWorkflowDetailsDraft).not.toHaveBeenCalled();
  });

  it('autosaves the trimmed name into the draft with the live version it was based on', async () => {
    (saveWorkflowDetailsDraft as jest.Mock).mockResolvedValue({
      data: { entity: draft({ en: 'Antenatal care', bn: 'প্রসবপূর্ব সেবা' }, { hasDraft: true }) }
    });
    show(EDIT);
    fireEvent.change(await screen.findByTestId('display-name-en'), { target: { value: ' Antenatal care ' } });
    fireEvent.change(screen.getByTestId('display-name-bn'), { target: { value: 'প্রসবপূর্ব সেবা' } });

    await waitFor(
      () =>
        expect(saveWorkflowDetailsDraft).toHaveBeenCalledWith(
          'anc',
          { displayName: { en: 'Antenatal care', bn: 'প্রসবপূর্ব সেবা' } },
          3
        ),
      { timeout: 3000 }
    );
    expect(onSaved).toHaveBeenCalled();
    expect(await screen.findByTestId('autosave-status')).toHaveTextContent('Saved to draft');
  });

  it('does not autosave more than 40 characters', async () => {
    show(EDIT);
    fireEvent.change(await screen.findByTestId('display-name-en'), { target: { value: 'A'.repeat(41) } });

    expect(screen.getByText('Use 40 characters or fewer.')).toBeInTheDocument();
    await new Promise((resolve) => setTimeout(resolve, 2000));
    expect(saveWorkflowDetailsDraft).not.toHaveBeenCalled();
  });

  it('lets a translator change only the Bangla name', async () => {
    show(TRANSLATE);

    expect(await screen.findByTestId('display-name-en')).toBeDisabled();
    expect(screen.getByTestId('display-name-bn')).toBeEnabled();
  });

  it('a viewer cannot change or save it', async () => {
    show(['workflow.view']);

    expect(await screen.findByTestId('display-name-bn')).toBeDisabled();
    expect(screen.queryByTestId('display-name-save')).not.toBeInTheDocument();
  });

  it('says a registration has no display name', async () => {
    (getWorkflowDraft as jest.Mock).mockResolvedValue({
      data: { entity: draft(undefined, { displayNameEditable: false }) }
    });
    show(EDIT);

    expect(await screen.findByText('Not shown as a tile, so it has no display name.')).toBeInTheDocument();
  });

  it('autosaves and shows the server message when saving fails', async () => {
    (saveWorkflowDetailsDraft as jest.Mock).mockRejectedValue({
      response: { data: { errors: [{ message: 'Someone else published v4. Reload to see it.' }] } }
    });
    show(EDIT);
    fireEvent.change(await screen.findByTestId('display-name-en'), { target: { value: 'Antenatal care' } });

    await waitFor(
      () =>
        expect(screen.getByTestId('autosave-status')).toHaveTextContent(
          'Not saved: Someone else published v4. Reload to see it.'
        ),
      { timeout: 3000 }
    );
  });

  it("names the second language box after the server's culture, keyed by its code (#7)", async () => {
    (getWorkflowDraft as jest.Mock).mockResolvedValue({
      data: {
        entity: draft(
          { en: 'ANC', sw: '' },
          { languageCode: 'sw', languageName: 'Kiswahili', liveDisplayName: { en: 'ANC' } }
        )
      }
    });
    show(EDIT);

    expect(await screen.findByLabelText('Kiswahili')).toBeInTheDocument();
    expect(screen.queryByTestId('display-name-bn')).not.toBeInTheDocument();
    expect(screen.getByTestId('display-name-sw')).toHaveAttribute('placeholder', 'ANC (the English name)');
  });

  it('shows only English when the server has no second language', async () => {
    (getWorkflowDraft as jest.Mock).mockResolvedValue({
      data: { entity: draft({ en: 'ANC' }, { languageCode: null, languageName: 'Second language' }) }
    });
    show(EDIT);

    expect(await screen.findByTestId('display-name-en')).toHaveValue('ANC');
    expect(screen.queryByTestId('display-name-bn')).not.toBeInTheDocument();
  });
});
