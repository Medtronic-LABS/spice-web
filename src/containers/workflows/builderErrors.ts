import toastCenter from '../../utils/toastCenter';

/**
 * How the Workflow Builder shows a failed request, in one place. The server's 422 carries a list of problems
 * (policy_violation: not allowed in this version; publish_blocked: fix before publishing); each is shown on its own
 * line, without repeats, at most MAX_LINES, then "…and N more". A 409 means someone else changed the workflow in the
 * meantime and says to reload. Anything else shows the server's message, or the fallback.
 */
export const MAX_LINES = 5;

export interface IBuilderError {
  title: string;
  lines: string[];
}

const problemsOf = (e: any): string[] => {
  const list = e?.errors ?? e?.response?.data?.errors;
  if (!Array.isArray(list)) {
    return [];
  }
  return Array.from(
    new Set(list.map((p: any) => (typeof p?.message === 'string' ? p.message.trim() : '')).filter(Boolean))
  ) as string[];
};

const statusOf = (e: any): number | undefined => e?.statusCode ?? e?.response?.status;

const messageOf = (e: any): string => (e?.response?.data?.message || e?.message || '').trim();

const codeOf = (e: any): string | undefined => e?.code ?? e?.response?.data?.code;

const TITLES: Record<string, string> = {
  policy_violation: 'Not allowed in this version',
  publish_blocked: 'Fix these before publishing'
};

/** A short heading and the lines under it; the heading is the screen's own unless the server's code names one. */
export const describeBuilderError = (e: unknown, fallback: string, title = 'Not saved'): IBuilderError => {
  const problems = problemsOf(e);
  const status = statusOf(e);
  if (problems.length) {
    const shown = problems.slice(0, MAX_LINES);
    if (problems.length > MAX_LINES) {
      shown.push(`…and ${problems.length - MAX_LINES} more`);
    }
    return { title: TITLES[codeOf(e) ?? ''] ?? title, lines: shown };
  }
  if (status === 409) {
    return {
      title: 'Changed by someone else',
      lines: [messageOf(e) || 'This workflow was changed by someone else. Reload it and make your change again.']
    };
  }
  return { title, lines: [messageOf(e) || fallback] };
};

/** The error as text under a field or section (which says "Not saved" itself): one problem per line. */
export const builderErrorText = (e: unknown, fallback: string): string =>
  describeBuilderError(e, fallback).lines.join('\n');

/** The error as a toast: the heading, then one problem per line. */
export const toastBuilderError = (e: unknown, fallback: string, title?: string) => {
  const { title: heading, lines } = describeBuilderError(e, fallback, title);
  toastCenter.error(heading, lines.join('\n'));
};
