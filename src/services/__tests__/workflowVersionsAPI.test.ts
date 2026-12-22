import axios from 'axios';

import { getWorkingForm, publishWorkflow, saveFormToDraft } from '../workflowVersionsAPI';

jest.mock('axios');
const mockAxios = axios as unknown as jest.Mock;

/** A server with one draft: a save that does not carry the draft's current hash is refused, as spice-service does. */
const slowServer = () => {
  const draft = { hash: null as string | null, formInput: 'live' };
  const calls: string[] = [];
  let saves = 0;
  const answer = () => ({
    data: {
      entity: {
        name: 'ANC',
        liveVersion: 1,
        forms: [{ formType: 'anc', draftHash: draft.hash, formInput: draft.formInput }]
      }
    }
  });
  mockAxios.mockImplementation(async ({ method, data }: any) => {
    calls.push(method);
    if (method === 'PUT') {
      await new Promise((resolve) => setTimeout(resolve, 20));
      if (data.draftHash !== draft.hash || data.formInput === 'bad') {
        throw new Error('409');
      }
      draft.hash = `h${++saves}`;
      draft.formInput = data.formInput;
    }
    return answer();
  });
  return { draft, calls };
};

describe('workflowVersionsAPI: one draft call at a time (UHIS-3819)', () => {
  it('Save draft during a slow autosave is not refused', async () => {
    const { draft } = slowServer();
    await getWorkingForm('a', 'anc');
    await Promise.all([saveFormToDraft('a', 'anc', 'first'), saveFormToDraft('a', 'anc', 'second')]);
    expect(draft).toEqual({ hash: 'h2', formInput: 'second' });
  });

  it('a read during a save returns the saved form', async () => {
    slowServer();
    await getWorkingForm('b', 'anc');
    const save = saveFormToDraft('b', 'anc', 'new');
    const { data } = await getWorkingForm('b', 'anc');
    await save;
    expect(data.entity.formInput).toBe('new');
  });

  it('a failed save does not stop the next one, and publish waits for both', async () => {
    const { draft, calls } = slowServer();
    await getWorkingForm('c', 'anc');
    const failed = expect(saveFormToDraft('c', 'anc', 'bad')).rejects.toThrow('409');
    const saved = saveFormToDraft('c', 'anc', 'good');
    await publishWorkflow('c', 1);
    expect(draft.formInput).toBe('good');
    expect(calls).toEqual(['GET', 'PUT', 'PUT', 'POST']);
    await Promise.all([failed, saved]);
  });

  it('two workflows do not wait for each other', () => {
    slowServer();
    saveFormToDraft('d', 'anc', 'x');
    saveFormToDraft('e', 'anc', 'x');
    expect(mockAxios.mock.calls.filter(([c]) => /\/(d|e)\//.test(c.url))).toHaveLength(2);
  });
});
