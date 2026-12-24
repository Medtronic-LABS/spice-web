import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';

import BuilderTranslations from '../BuilderTranslations';
import { DraftSaverProvider } from '../DraftSaver';
import Translations from '../Translations';
import {
  exportWorkflowTranslations,
  getWorkflowTranslations,
  importWorkflowTranslations,
  saveWorkflowTranslations
} from '../../../services/workflowVersionsAPI';
import { fileDownload } from '../../../utils/commonUtils';
import toastCenter from '../../../utils/toastCenter';

jest.mock('../../../services/workflowVersionsAPI', () => ({
  ...jest.requireActual('../../../services/workflowVersionsAPI'),
  getWorkflowTranslations: jest.fn(),
  saveWorkflowTranslations: jest.fn(),
  exportWorkflowTranslations: jest.fn(),
  importWorkflowTranslations: jest.fn()
}));
jest.mock('../../../utils/commonUtils', () => ({
  ...jest.requireActual('../../../utils/commonUtils'),
  fileDownload: jest.fn()
}));
jest.mock('../../../utils/toastCenter', () => ({
  __esModule: true,
  default: { success: jest.fn(), error: jest.fn() },
  getErrorToastArgs: (e: Error, name: string, message: string) => [name, e?.message || message, {}]
}));

const text = (key: string, en: string, bn: string, status: string, extra = {}) => ({
  key,
  formType: 'anc',
  fieldId: key.split('|')[1],
  kind: 'title',
  where: `General › ${en}`,
  type: 'Question',
  en,
  bn,
  status,
  translatedFrom: null,
  maxLength: 300,
  ...extra
});

const LIST = {
  key: 'anc',
  name: 'ANC',
  liveVersion: 3,
  hasDraft: false,
  total: 3,
  done: 1,
  missing: 1,
  outdated: 1,
  coverage: 66,
  // the server's second language, from its culture table
  languageCode: 'bn',
  languageName: 'Bangla',
  rows: [
    text('anc|weight|title', 'Body weight', 'ওজন', 'OUTDATED', { translatedFrom: 'Weight' }),
    text('anc|height|title', 'Height', '', 'MISSING'),
    text('anc|bp|title', 'Blood pressure', 'রক্তচাপ', 'DONE')
  ]
};

const CHECK = {
  applied: false,
  applicable: 1,
  summary: { NEW: 1, CHANGED: 0, UNCHANGED: 1, BLANK: 0, OUTDATED: 0, SKIPPED: 0, BLOCKED: 1, TOO_LONG: 0 },
  rows: [
    {
      line: 3,
      key: 'anc|height|title',
      where: 'General › Height',
      en: 'Height',
      currentBn: '',
      fileBn: 'উচ্চতা',
      result: 'NEW',
      message: null
    },
    {
      line: 4,
      key: 'anc|bp|title',
      where: 'General › Blood pressure',
      en: 'Blood pressure',
      currentBn: 'রক্তচাপ',
      fileBn: 'x',
      result: 'BLOCKED',
      message: 'Translation drops {unit}.'
    }
  ],
  draft: null
};

describe('BuilderTranslations (UHIS-3823)', () => {
  const onSaved = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    (getWorkflowTranslations as jest.Mock).mockResolvedValue({ data: { entity: LIST } });
    (saveWorkflowTranslations as jest.Mock).mockResolvedValue({ data: { entity: {} } });
  });

  const show = (canEdit = true) =>
    render(<BuilderTranslations workflowKey='anc' onSaved={onSaved} canEdit={canEdit} />);

  it('shows the coverage, each status and what an outdated Bangla was written for', async () => {
    show();
    expect(await screen.findByTestId('coverage-summary')).toHaveTextContent(
      'Bangla 66%: 1 done, 1 missing, 1 outdated'
    );
    expect(screen.getAllByTestId('translation-status').map((s) => s.textContent)).toEqual([
      'Outdated',
      'Missing',
      'Done'
    ]);
    expect(screen.getByText('Bangla was written for: Weight')).toBeInTheDocument();
  });

  it('filters by status', async () => {
    show();
    await screen.findByTestId('coverage-summary');
    // UHIS-4043: the filters are the app's tabs
    fireEvent.click(screen.getByRole('tab', { name: 'Outdated' }));
    expect(screen.getAllByTestId('translation-row')).toHaveLength(1);
    fireEvent.click(screen.getByRole('tab', { name: 'Missing' }));
    expect(screen.getAllByTestId('translation-row')[0]).toHaveTextContent('Height');
  });

  it('searches the place, English, Bangla and key, and says when nothing matches', async () => {
    show();
    await screen.findByTestId('coverage-summary');
    // UHIS-4043: the card's shared search box, which searches after a short pause in typing
    const search = (value: string) => fireEvent.change(screen.getByTestId('table-search-input'), { target: { value } });
    search('blood');
    await waitFor(() => expect(screen.getAllByTestId('translation-row')).toHaveLength(1));
    expect(screen.getAllByTestId('translation-row')[0]).toHaveTextContent('Blood pressure');
    search('ওজন');
    await waitFor(() => expect(screen.getAllByTestId('translation-row')[0]).toHaveTextContent('Body weight'));
    search('zzz');
    await waitFor(() => expect(screen.queryAllByTestId('translation-row')).toHaveLength(0));
    expect(screen.getByText('No texts match.')).toBeInTheDocument();
  });

  it('saves the Bangla when the user leaves the field, but not when they cancel', async () => {
    render(
      <DraftSaverProvider>
        <BuilderTranslations workflowKey='anc' onSaved={onSaved} />
      </DraftSaverProvider>
    );
    fireEvent.click(await screen.findByRole('button', { name: 'Edit Bangla for Height' }));
    fireEvent.change(screen.getByLabelText('translation-anc|height|title'), { target: { value: 'উচ্চতা' } });
    fireEvent.blur(screen.getByLabelText('translation-anc|height|title'), {
      relatedTarget: screen.getByRole('button', { name: 'Cancel' })
    });
    expect(saveWorkflowTranslations).not.toHaveBeenCalled();
    fireEvent.blur(screen.getByLabelText('translation-anc|height|title'));
    await waitFor(() =>
      expect(saveWorkflowTranslations).toHaveBeenCalledWith(
        'anc',
        { items: [{ key: 'anc|height|title', bn: 'উচ্চতা' }] },
        3
      )
    );
    expect(saveWorkflowTranslations).toHaveBeenCalledTimes(1);
  });

  it('saves an edited Bangla into the draft by its key and live version', async () => {
    show();
    fireEvent.click(await screen.findByRole('button', { name: 'Edit Bangla for Height' }));
    fireEvent.change(screen.getByLabelText('translation-anc|height|title'), { target: { value: 'উচ্চতা' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() =>
      expect(saveWorkflowTranslations).toHaveBeenCalledWith(
        'anc',
        { items: [{ key: 'anc|height|title', bn: 'উচ্চতা' }] },
        3
      )
    );
    await waitFor(() => expect(onSaved).toHaveBeenCalled());
    expect(getWorkflowTranslations).toHaveBeenCalledTimes(2);
  });

  it('does not let a Bangla longer than its limit be saved', async () => {
    show();
    fireEvent.click(await screen.findByRole('button', { name: 'Edit Bangla for Height' }));
    fireEvent.change(screen.getByLabelText('translation-anc|height|title'), { target: { value: 'ক'.repeat(301) } });
    expect(screen.getByText('Use 300 characters or fewer.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
  });

  it('marks an outdated text reviewed', async () => {
    show();
    fireEvent.click(await screen.findByRole('button', { name: 'Mark reviewed: Body weight' }));
    await waitFor(() =>
      expect(saveWorkflowTranslations).toHaveBeenCalledWith('anc', { reviewed: ['anc|weight|title'] }, 3)
    );
  });

  it('is read-only without a translation permission, but can still download', async () => {
    (exportWorkflowTranslations as jest.Mock).mockResolvedValue({ data: 'bytes' });
    show(false);
    await screen.findByTestId('coverage-summary');
    expect(screen.queryByRole('button', { name: /Edit Bangla/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Mark reviewed/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Upload Excel/ })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Download Excel/ }));
    await waitFor(() =>
      expect(fileDownload).toHaveBeenCalledWith(
        'bytes',
        'anc-translations',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        '.xlsx'
      )
    );
  });

  it('checks an uploaded file first, then applies it to the draft', async () => {
    (importWorkflowTranslations as jest.Mock)
      .mockResolvedValueOnce({ data: { entity: { ...CHECK, ignoredColumns: ['Hindi', 'Notes'] } } })
      .mockResolvedValueOnce({ data: { entity: { ...CHECK, applied: true } } });
    show();
    await screen.findByTestId('coverage-summary');
    const file = new File(['x'], 'anc-translations.xlsx');
    fireEvent.change(screen.getByTestId('translation-upload'), { target: { files: [file] } });

    const panel = await screen.findByTestId('upload-check');
    expect(within(panel).getByTestId('upload-summary')).toHaveTextContent('New: 1');
    expect(within(panel).getByTestId('upload-summary')).toHaveTextContent('Blocked (drops a {placeholder}): 1');
    expect(within(panel).getByTestId('upload-ignored-columns')).toHaveTextContent(
      'Columns not read: Hindi, Notes. Only the Bangla column is used.'
    );
    expect(within(panel).getByText('Translation drops {unit}.')).toBeInTheDocument();
    expect(importWorkflowTranslations).toHaveBeenCalledWith('anc', file, false, 3);
    expect(saveWorkflowTranslations).not.toHaveBeenCalled();

    // UHIS-4043: the check opens in the shared modal; Apply is its main button
    expect(screen.getByTestId('modal-title')).toHaveTextContent('Check of anc-translations.xlsx');
    fireEvent.click(screen.getByRole('button', { name: 'Apply 1 change to the draft' }));
    await waitFor(() => expect(importWorkflowTranslations).toHaveBeenLastCalledWith('anc', file, true, 3));
    await waitFor(() => expect(screen.queryByTestId('upload-check')).not.toBeInTheDocument());
    expect(toastCenter.success).toHaveBeenCalledWith(expect.anything(), '1 Bangla text applied to the draft.');
  });

  it('closes the upload check on Cancel without applying it (UHIS-4043)', async () => {
    (importWorkflowTranslations as jest.Mock).mockResolvedValueOnce({ data: { entity: CHECK } });
    show();
    await screen.findByTestId('coverage-summary');
    fireEvent.change(screen.getByTestId('translation-upload'), {
      target: { files: [new File(['x'], 'anc-translations.xlsx')] }
    });
    await screen.findByTestId('upload-check');

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByTestId('upload-check')).not.toBeInTheDocument();
    expect(importWorkflowTranslations).toHaveBeenCalledTimes(1);
  });

  it('shows why an upload was rejected', async () => {
    (importWorkflowTranslations as jest.Mock).mockRejectedValue(
      new Error('Upload rejected: this file is for PNC, not ANC.')
    );
    show();
    await screen.findByTestId('coverage-summary');
    fireEvent.change(screen.getByTestId('translation-upload'), { target: { files: [new File(['x'], 'pnc.xlsx')] } });
    await waitFor(() =>
      expect(toastCenter.error).toHaveBeenCalledWith(
        'Upload rejected',
        'Upload rejected: this file is for PNC, not ANC.'
      )
    );
    expect(screen.queryByTestId('upload-check')).not.toBeInTheDocument();
  });

  it('is what Step 3 shows for a versioned workflow', async () => {
    render(<Translations formTypes={['anc']} workflowKey='anc' />);
    expect(await screen.findByTestId('coverage-summary')).toHaveTextContent('1 outdated');
    expect(getWorkflowTranslations).toHaveBeenCalledWith('anc');
  });
});
