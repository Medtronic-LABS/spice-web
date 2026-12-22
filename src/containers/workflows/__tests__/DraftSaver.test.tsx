import { act, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';

import { AUTOSAVE_DELAY_MS, AutosaveStatus, DraftSaverProvider, useAutosave, useSaveAllDrafts } from '../DraftSaver';

const Field = ({ save }: { save: (value: string) => Promise<void> }) => {
  const [saved, setSaved] = useState('');
  const [value, setValue] = useState('');
  const status = useAutosave('field', value !== saved, async () => {
    await save(value);
    setSaved(value);
  });
  return (
    <>
      <input aria-label='name' value={value} onChange={(e) => setValue(e.target.value)} />
      <AutosaveStatus {...status} />
    </>
  );
};

const SaveDraft = () => {
  const saveAll = useSaveAllDrafts();
  return (
    <button type='button' onClick={() => saveAll().catch(() => undefined)}>
      Save draft
    </button>
  );
};

const open = (save: (value: string) => Promise<void>) =>
  render(
    <DraftSaverProvider>
      <Field save={save} />
      <SaveDraft />
    </DraftSaverProvider>
  );

describe('DraftSaver (PRD V1 UC-06: autosave and Save draft)', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('saves once, shortly after the last change', async () => {
    const save = jest.fn().mockResolvedValue(undefined);
    open(save);

    fireEvent.change(screen.getByLabelText('name'), { target: { value: 'W' } });
    act(() => jest.advanceTimersByTime(AUTOSAVE_DELAY_MS - 100));
    fireEvent.change(screen.getByLabelText('name'), { target: { value: 'Weight' } });
    expect(save).not.toHaveBeenCalled();

    await act(async () => {
      jest.advanceTimersByTime(AUTOSAVE_DELAY_MS);
    });
    expect(save).toHaveBeenCalledTimes(1);
    expect(save).toHaveBeenCalledWith('Weight');
    expect(screen.getByTestId('autosave-status')).toHaveTextContent('Saved to draft');
  });

  it('Save draft saves a pending change at once', async () => {
    const save = jest.fn().mockResolvedValue(undefined);
    open(save);

    fireEvent.change(screen.getByLabelText('name'), { target: { value: 'Height' } });
    await act(async () => {
      fireEvent.click(screen.getByText('Save draft'));
    });
    expect(save).toHaveBeenCalledWith('Height');
  });

  it('shows a failed save on the field instead of losing it', async () => {
    const save = jest.fn().mockRejectedValue({ response: { data: { message: 'Draft changed by Karim' } } });
    open(save);

    fireEvent.change(screen.getByLabelText('name'), { target: { value: 'Height' } });
    await act(async () => {
      jest.advanceTimersByTime(AUTOSAVE_DELAY_MS);
    });
    expect(screen.getByTestId('autosave-status')).toHaveTextContent('Not saved: Draft changed by Karim');
    expect(screen.getByLabelText('name')).toHaveValue('Height');
  });

  it('does nothing without a change', async () => {
    const save = jest.fn().mockResolvedValue(undefined);
    open(save);

    await act(async () => {
      jest.advanceTimersByTime(AUTOSAVE_DELAY_MS * 2);
      fireEvent.click(screen.getByText('Save draft'));
    });
    expect(save).not.toHaveBeenCalled();
  });

  it('Save draft fails with the reason when a change cannot be saved, and still saves the others (UHIS-3852)', async () => {
    const save = jest.fn().mockResolvedValue(undefined);
    const blockedSave = jest.fn();
    const result = jest.fn();
    const Blocked = () => {
      useAutosave('blocked', true, blockedSave, true, 'Use 40 characters or fewer.');
      const saveAll = useSaveAllDrafts();
      return (
        <button
          type='button'
          onClick={() =>
            saveAll().then(
              () => result('saved'),
              (e) => result(e.message)
            )
          }
        >
          Save all
        </button>
      );
    };
    render(
      <DraftSaverProvider>
        <Blocked />
        <Field save={save} />
      </DraftSaverProvider>
    );
    fireEvent.change(screen.getByLabelText('name'), { target: { value: 'Height' } });
    await act(async () => {
      fireEvent.click(screen.getByText('Save all'));
    });

    expect(result).toHaveBeenCalledWith('Use 40 characters or fewer.');
    expect(save).toHaveBeenCalledWith('Height');
    expect(blockedSave).not.toHaveBeenCalled();
  });
});
