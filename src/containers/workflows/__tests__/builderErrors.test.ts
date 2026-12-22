import ApiError from '../../../global/ApiError';
import { MAX_LINES, builderErrorText, describeBuilderError } from '../builderErrors';

const problems = (n: number) =>
  Array.from({ length: n }, (_, i) => ({
    path: `ncd.formLayout[q${i}].inputType`,
    fieldId: `q${i}`,
    message: `q${i}: inputType cannot change in this version`
  }));

describe('builderErrors', () => {
  it('keeps the server problem list on ApiError and shows one problem per line', () => {
    const e = new ApiError(
      {
        name: 'Oops',
        message: 'Not allowed in this version of the Workflow Builder: a; b',
        code: 'policy_violation',
        errors: problems(2)
      },
      422
    );
    expect(e.errors).toHaveLength(2);
    expect(describeBuilderError(e, 'fallback')).toEqual({
      title: 'Not allowed in this version',
      lines: ['q0: inputType cannot change in this version', 'q1: inputType cannot change in this version']
    });
    expect(builderErrorText(e, 'fallback')).toBe(
      'q0: inputType cannot change in this version\nq1: inputType cannot change in this version'
    );
  });

  it('shows at most MAX_LINES problems, without repeats, then how many more', () => {
    const list = [...problems(MAX_LINES + 3), problems(1)[0]];
    const { lines } = describeBuilderError(new ApiError({ name: 'Oops', message: 'long', errors: list }, 422), 'x');
    expect(lines).toHaveLength(MAX_LINES + 1);
    expect(lines[MAX_LINES]).toBe('…and 3 more');
  });

  it('names a publish block, a stale change and a plain refusal', () => {
    expect(
      describeBuilderError(
        new ApiError({ name: 'Oops', message: 'm', code: 'publish_blocked', errors: problems(1) }, 422),
        'x'
      ).title
    ).toBe('Fix these before publishing');
    const stale = describeBuilderError(
      new ApiError({ name: 'Oops', message: 'Someone else changed this workflow. Reload it.' }, 409),
      'x'
    );
    expect(stale).toEqual({
      title: 'Changed by someone else',
      lines: ['Someone else changed this workflow. Reload it.']
    });
    expect(
      builderErrorText(new ApiError({ name: 'Oops', message: 'Upload rejected: it is larger than 2 MB.' }, 400), 'x')
    ).toBe('Upload rejected: it is larger than 2 MB.');
    expect(builderErrorText(new ApiError({ name: 'Oops', message: '' }, 500), 'Not saved')).toBe('Not saved');
    expect(
      describeBuilderError(new ApiError({ name: 'Oops', message: 'bad file' }, 400), 'x', 'Upload rejected').title
    ).toBe('Upload rejected');
  });

  it('still reads an axios-shaped error, with the screen heading when the server sends no code', () => {
    const e = { response: { status: 422, data: { message: 'm', errors: problems(1) } } };
    expect(describeBuilderError(e, 'x')).toEqual({
      title: 'Not saved',
      lines: ['q0: inputType cannot change in this version']
    });
  });
});
