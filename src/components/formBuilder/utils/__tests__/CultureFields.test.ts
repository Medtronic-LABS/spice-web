import { hadNoTitle, isTranslationStale, parseCultureText, rememberOriginalTexts } from '../CultureFields';

describe('CultureFields', () => {
  const loaded = [{ id: 'weight', title: 'Weight', titleCulture: 'ওজন', hint: 'kg', hintCulture: 'কেজি' }];

  beforeEach(() => rememberOriginalTexts(loaded));

  it('turns empty Bangla text into nothing so the app falls back to English', () => {
    expect(parseCultureText('')).toBeUndefined();
    expect(parseCultureText('   ')).toBeUndefined();
    expect(parseCultureText(undefined)).toBeUndefined();
    expect(parseCultureText('ওজন')).toBe('ওজন');
  });

  it('is not stale when nothing changed', () => {
    expect(isTranslationStale({ ...loaded[0] }, 'titleCulture')).toBe(false);
  });

  it('is stale when the English text changed and the Bangla text did not', () => {
    expect(isTranslationStale({ ...loaded[0], title: 'Body weight' }, 'titleCulture')).toBe(true);
  });

  it('is not stale once the Bangla text is updated too', () => {
    expect(isTranslationStale({ ...loaded[0], title: 'Body weight', titleCulture: 'শরীরের ওজন' }, 'titleCulture')).toBe(
      false
    );
  });

  it('never warns when there was no Bangla text to begin with, or for an unknown field', () => {
    rememberOriginalTexts([{ id: 'a', title: 'A' }]);
    expect(isTranslationStale({ id: 'a', title: 'B' }, 'titleCulture')).toBe(false);
    expect(isTranslationStale({ id: 'zzz', title: 'B', titleCulture: 'x' }, 'titleCulture')).toBe(false);
  });

  it('only compares the matching pair', () => {
    expect(isTranslationStale({ ...loaded[0], title: 'Body weight' }, 'hintCulture')).toBe(false);
    expect(isTranslationStale({ ...loaded[0], hint: 'kilograms' }, 'hintCulture')).toBe(true);
  });
});

describe('hadNoTitle', () => {
  // UHIS-3423: hidden helper labels (EDD, gestationalWeek of the PW profile form) have no display name; saving the form
  // must not require one from the admin.
  it('is true for a field loaded without a display name and false for one that had it', () => {
    rememberOriginalTexts([{ id: 'EDD', title: '' }, { id: 'noKey' }, { id: 'weight', title: 'Weight' }]);

    expect(hadNoTitle('EDD')).toBe(true);
    expect(hadNoTitle('noKey')).toBe(true);
    expect(hadNoTitle('weight')).toBe(false);
    expect(hadNoTitle('unknown')).toBe(false);
    expect(hadNoTitle(undefined)).toBe(false);
  });
});
