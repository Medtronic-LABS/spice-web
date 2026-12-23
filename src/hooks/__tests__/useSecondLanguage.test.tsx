import { renderHook, waitFor } from '@testing-library/react';

import { fetchCultureList } from '../../services/healthFacilityAPI';
import useSecondLanguage, { loadCultures, resetCultures, secondLanguageOf } from '../useSecondLanguage';

jest.mock('../../services/healthFacilityAPI', () => ({ fetchCultureList: jest.fn() }));
const fetchMock = fetchCultureList as jest.Mock;

describe('useSecondLanguage', () => {
  beforeEach(() => {
    resetCultures();
    fetchMock.mockReset();
  });

  it('picks the lowest-id culture that is not English, like the server', () => {
    expect(
      secondLanguageOf([
        { id: 1, code: 'en', name: 'English' },
        { id: 7, code: 'fr', name: 'French' },
        { id: 2, code: 'bn', name: 'বাংলা (Bangla)' }
      ])
    ).toEqual({ code: 'bn', name: 'বাংলা (Bangla)' });
    expect(secondLanguageOf([{ id: 3, code: 'sw', name: 'Kiswahili' }])).toEqual({ code: 'sw', name: 'Kiswahili' });
    expect(secondLanguageOf([{ id: 3, code: 'sw' }])).toEqual({ code: 'sw', name: 'sw' });
  });

  it('has no second language when the server has only English or nothing', () => {
    expect(secondLanguageOf([{ id: 1, code: 'en', name: 'English' }])).toBeUndefined();
    expect(secondLanguageOf([])).toBeUndefined();
    expect(secondLanguageOf(undefined)).toBeUndefined();
  });

  it('reads the cultures once and gives the language to the screen', async () => {
    fetchMock.mockResolvedValue({
      data: {
        entity: [
          { id: 1, code: 'en' },
          { id: 2, code: 'sw', name: 'Kiswahili' }
        ]
      }
    });
    const { result } = renderHook(() => useSecondLanguage());
    await waitFor(() => expect(result.current).toEqual({ code: 'sw', name: 'Kiswahili' }));
    await loadCultures();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('tries again after a failed read', async () => {
    fetchMock.mockRejectedValueOnce(new Error('down')).mockResolvedValue({ data: { entity: [] } });
    expect(await loadCultures()).toEqual([]);
    await loadCultures();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
