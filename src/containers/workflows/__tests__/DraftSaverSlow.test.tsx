import { act, fireEvent, render } from '@testing-library/react';
import { useState } from 'react';

import { AUTOSAVE_DELAY_MS, DraftSaverProvider, useAutosave, useSaveAllDrafts } from '../DraftSaver';

/** A section like the builder's: `save` is a new function on every render, and the change stays until it is saved. */
const Section = ({ send }: { send: (value: string) => Promise<void> }) => {
  const [value, setValue] = useState('new');
  const [saved, setSaved] = useState('old');
  useAutosave('s', value !== saved, async () => {
    await send(value);
    setSaved(value);
  });
  return <input aria-label='name' value={value} onChange={(e) => setValue(e.target.value)} />;
};

/** Small steps, so React renders between them as it does in the browser. */
const pass = async (ms: number) => {
  for (let t = 0; t < ms; t += 100) {
    await act(async () => {
      jest.advanceTimersByTime(100);
    });
  }
};

describe('useAutosave on a slow server', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('sends a change once, however long the save takes', async () => {
    const send = jest.fn(() => new Promise<void>((resolve) => setTimeout(resolve, AUTOSAVE_DELAY_MS * 10)));
    render(
      <DraftSaverProvider>
        <Section send={send} />
      </DraftSaverProvider>
    );
    await pass(AUTOSAVE_DELAY_MS * 30);
    expect(send).toHaveBeenCalledTimes(1);
  });

  it('what is typed during a save is saved after it', async () => {
    const send = jest.fn((_value: string) => new Promise<void>((r) => setTimeout(r, AUTOSAVE_DELAY_MS * 4)));
    const { getByLabelText } = render(
      <DraftSaverProvider>
        <Section send={send} />
      </DraftSaverProvider>
    );
    await pass(AUTOSAVE_DELAY_MS * 2);
    fireEvent.change(getByLabelText('name'), { target: { value: 'newer' } });
    await pass(AUTOSAVE_DELAY_MS * 30);
    expect(send.mock.calls.map(([v]) => v)).toEqual(['new', 'newer']);
  });
});

/** Like Section, but tells the autosave what it would save (as the builder's sections do). */
const Tracked = ({ send }: { send: (value: string) => Promise<void> }) => {
  const [value, setValue] = useState('new');
  const [saved, setSaved] = useState('old');
  const status = useAutosave(
    't',
    value !== saved,
    async () => {
      await send(value);
      setSaved(value);
    },
    true,
    '',
    value
  );
  return (
    <>
      <input aria-label='name' value={value} onChange={(e) => setValue(e.target.value)} />
      <span data-testid='state'>{status.state}</span>
    </>
  );
};

const SaveAll = () => {
  const saveAll = useSaveAllDrafts();
  return (
    <button type='button' onClick={() => saveAll().catch(() => undefined)}>
      Save draft
    </button>
  );
};

describe('useAutosave when the server refuses the change', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  const refusing = () => jest.fn((_value: string) => Promise.reject(new Error('NCD is now at version 9')));

  it('does not send a refused change again on its own', async () => {
    const send = refusing();
    const { getByTestId } = render(
      <DraftSaverProvider>
        <Tracked send={send} />
      </DraftSaverProvider>
    );
    await pass(AUTOSAVE_DELAY_MS * 20);
    expect(send).toHaveBeenCalledTimes(1);
    expect(getByTestId('state')).toHaveTextContent('error');
  });

  it('sends it again after the next edit, or at once on Save draft', async () => {
    const send = refusing();
    const { getByLabelText, getByText } = render(
      <DraftSaverProvider>
        <Tracked send={send} />
        <SaveAll />
      </DraftSaverProvider>
    );
    await pass(AUTOSAVE_DELAY_MS * 3);
    fireEvent.change(getByLabelText('name'), { target: { value: 'newer' } });
    await pass(AUTOSAVE_DELAY_MS * 10);
    fireEvent.click(getByText('Save draft'));
    await pass(AUTOSAVE_DELAY_MS * 10);
    expect(send.mock.calls.map(([v]) => v)).toEqual(['new', 'newer', 'newer']);
  });

  it('what is typed during a save is saved after it', async () => {
    const send = jest.fn((_value: string) => new Promise<void>((r) => setTimeout(r, AUTOSAVE_DELAY_MS * 4)));
    const { getByLabelText } = render(
      <DraftSaverProvider>
        <Tracked send={send} />
      </DraftSaverProvider>
    );
    await pass(AUTOSAVE_DELAY_MS * 2);
    fireEvent.change(getByLabelText('name'), { target: { value: 'newer' } });
    await pass(AUTOSAVE_DELAY_MS * 30);
    expect(send.mock.calls.map(([v]) => v)).toEqual(['new', 'newer']);
  });
});
