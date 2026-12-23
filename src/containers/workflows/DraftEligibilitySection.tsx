import { useEffect, useRef, useState } from 'react';

import {
  getWorkflowDraft,
  AGE_OPS,
  IAgeLine,
  IEligibility,
  IWorkflowDraft,
  OP_SYMBOL,
  saveWorkflowDetailsDraft,
  WORKFLOW_KEYS
} from '../../services/workflowVersionsAPI';
import toastCenter from '../../utils/toastCenter';
import { AutosaveStatus, useAutosave } from './DraftSaver';
import { builderErrorText } from './builderErrors';

interface IProps {
  workflowKey: string;
  /** The user's Workflow Builder keys: changing eligibility needs workflow.edit. */
  permissions: string[];
  /** Changes after anything was saved into the draft, so the section reads the draft again. */
  refreshKey: number;
  /** Called after the eligibility was saved into the draft. */
  onSaved: () => void;
}

const MAX_YEARS = 120;
const INCOMPLETE = 'Complete every eligibility criterion.';
const ORDER = 'The first value must be smaller.';

/** The line in words, e.g. Age ≥ 14 years. */
export const lineText = (line: IAgeLine) =>
  `Age ${OP_SYMBOL[line.op] || line.op} ${line.value ?? '…'} ${line.value === 1 ? 'year' : 'years'}`;

/** The PRD's read-back of the criteria. */
export const summaryOf = (gender: string | null | undefined, lines: IEligibility) => {
  const parts = [
    ...(gender ? [`Gender = ${gender}`] : []),
    ...[lines.lower, lines.upper].filter((l): l is IAgeLine => !!l).map(lineText)
  ];
  return parts.length
    ? `Health workers see this workflow for patients where ${parts.join(' and ')}.`
    : 'Health workers see this workflow for every patient.';
};

const filled = (n: number | null | undefined): n is number => n !== null && n !== undefined;

/**
 * A line as the months the server stores, from (inclusive) and to (exclusive): ≥ N = N×12, > N = (N+1)×12,
 * ≤ N = N×12+1, < N = N×12.
 */
const monthsOf = (line: IAgeLine | undefined): { min?: number; max?: number } | undefined => {
  if (!line || !filled(line.value)) {
    return undefined;
  }
  const n = line.value;
  switch (line.op) {
    case '>=':
      return { min: n * 12 };
    case '>':
      return { min: (n + 1) * 12 };
    case '<=':
      return { max: n * 12 + 1 };
    case '<':
      return { max: n * 12 };
    default:
      return undefined;
  }
};

/** The same checks the server makes before publishing (PRD V2, V3), per line. */
export const lineErrors = (lines: IEligibility): { lower?: string; upper?: string } => {
  const out: { lower?: string; upper?: string } = {};
  (['lower', 'upper'] as const).forEach((side) => {
    const line = lines[side];
    if (!line) {
      return;
    }
    if (!filled(line.value)) {
      out[side] = INCOMPLETE;
    } else if (line.value < 0 || line.value > MAX_YEARS) {
      out[side] = `Enter an age from 0 to ${MAX_YEARS} years.`;
    }
  });
  // all lines must match: their overlap must leave some age
  const ranges = [monthsOf(lines.lower), monthsOf(lines.upper)].filter((r) => !!r) as { min?: number; max?: number }[];
  const mins = ranges.map((r) => r.min).filter(filled);
  const maxes = ranges.map((r) => r.max).filter(filled);
  if (!out.lower && !out.upper && mins.length && maxes.length && Math.max(...mins) >= Math.min(...maxes)) {
    out.upper = ORDER;
  }
  return out;
};

const errorText = (e: unknown) => builderErrorText(e, 'Something went wrong');

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/**
 * UHIS-3822 (B4): the workflow's age criteria as the PRD shows them (Age ≥ 14 years, Age ≤ 55 years). Only the
 * operator and the value of each existing line change (Selva, UHIS-3822: ≥ or > first, ≤ or < second); gender is shown locked, and no
 * line is added or removed. The
 * change goes into the workflow's draft and reaches the phones only when the draft is published.
 */
const DraftEligibilitySection = ({ workflowKey, permissions, refreshKey, onSaved }: IProps): React.ReactElement => {
  const [draft, setDraft] = useState<IWorkflowDraft | undefined>();
  const [lines, setLines] = useState<IEligibility>({});
  const [tab, setTab] = useState<'inclusion' | 'exclusion'>('inclusion');
  // setBusy was used only by the per-section save button, commented out below (PRD V1 UC-06: autosave + header Save draft)
  const [busy] = useState(false);
  // a change not yet saved is kept when the draft is read again (another section saved, or this one autosaved)
  const dirty = useRef(false);

  useEffect(() => {
    let cancelled = false;
    getWorkflowDraft(workflowKey)
      .then(({ data }) => {
        if (!cancelled) {
          setDraft(data.entity);
          if (!dirty.current) {
            setLines(data.entity.eligibility || {});
          }
        }
      })
      .catch((e) => toastCenter.error('Eligibility not loaded', errorText(e)));
    return () => {
      cancelled = true;
    };
  }, [workflowKey, refreshKey]);

  const unsaved = !!draft && !same(lines, draft.eligibility || {});
  dirty.current = unsaved;
  // PRD V1 UC-06: every change autosaves to the draft. UHIS-3852: an age that is missing or out of order is saved too,
  // with its warning; only Publish is blocked by it
  const autosave = useAutosave(
    `eligibility:${workflowKey}`,
    unsaved,
    async () => {
      const { data } = await saveWorkflowDetailsDraft(workflowKey, { eligibility: lines }, draft?.liveVersion ?? 0);
      setDraft(data.entity);
      onSaved();
    },
    !!draft?.eligibilityEditable && permissions.includes(WORKFLOW_KEYS.EDIT),
    '',
    lines
  );

  if (!draft) {
    return <section data-testid='eligibility' />;
  }
  if (!draft.eligibilityEditable) {
    return (
      <section data-testid='eligibility'>
        <h5>Eligibility</h5>
        <p className='text-muted'>Not editable in V1: this workflow&apos;s ages stay as the app sets them today.</p>
      </section>
    );
  }

  const saved = draft.eligibility || {};
  const canEdit = permissions.includes(WORKFLOW_KEYS.EDIT);
  const errors = lineErrors(lines);
  const changed = !same(lines, saved);

  const setLine = (side: 'lower' | 'upper', next: Partial<IAgeLine>) =>
    setLines({ ...lines, [side]: { ...(lines[side] as IAgeLine), ...next } });

  const yearsInput = (side: 'lower' | 'upper', label: string, invalid: boolean) => (
    <input
      aria-label={label}
      type='number'
      min={0}
      max={MAX_YEARS}
      step={1}
      className={`form-control ${invalid ? 'is-invalid' : ''}`}
      value={lines[side]?.value ?? ''}
      disabled={!canEdit || busy}
      onChange={(e) => setLine(side, { value: e.target.value === '' ? null : Math.trunc(Number(e.target.value)) })}
    />
  );

  // PRD V1 UC-06: autosave and the header's Save draft replace the per-section save button
  // const save = async () => {
  //   setBusy(true);
  //   try {
  //     const { data } = await saveWorkflowDetailsDraft(workflowKey, { eligibility: lines }, draft.liveVersion);
  //     setDraft(data.entity);
  //     setLines(data.entity.eligibility || {});
  //     toastCenter.success('Saved to draft', 'Publish the workflow to apply the new ages on the phones.');
  //     onSaved();
  //   } catch (e) {
  //     toastCenter.error('Eligibility not saved', errorText(e));
  //   } finally {
  //     setBusy(false);
  //   }
  // };

  const row = (side: 'lower' | 'upper') => {
    const line = lines[side];
    if (!line) {
      return null;
    }
    const label = side === 'lower' ? 'First age criterion' : 'Second age criterion';
    return (
      <div className='d-flex gap-2 align-items-start mb-2' data-testid={`eligibility-${side}`}>
        <span className='form-control-plaintext' style={{ width: 60 }}>
          Age
        </span>
        <select
          aria-label={`${label} operator`}
          className='form-select'
          style={{ width: 110 }}
          value={line.op}
          disabled={!canEdit || busy}
          onChange={(e) => setLine(side, { op: e.target.value })}
        >
          {AGE_OPS[side].map((op) => (
            <option key={op} value={op}>
              {OP_SYMBOL[op]}
            </option>
          ))}
        </select>
        <div style={{ width: 110 }}>
          {yearsInput(side, `${label} in years`, !!errors[side])}
          {errors[side] && <div className='invalid-feedback d-block'>{errors[side]}</div>}
        </div>
        <span className='form-control-plaintext'>years</span>
      </div>
    );
  };

  return (
    <section data-testid='eligibility' className='mb-3'>
      <h5>Eligibility</h5>
      <p className='mb-2' data-testid='eligibility-sentence'>
        {summaryOf(draft.eligibilityGender, lines)}
      </p>
      {draft.eligibilitySharedWith && (
        <p className='text-muted small' data-testid='eligibility-shared'>
          {draft.name} and {draft.eligibilitySharedWith} share this age rule on the phone: changing it here changes it
          for {draft.eligibilitySharedWith} too.
        </p>
      )}
      {/* PRD V1 UC-02: Inclusion and Exclusion tabs. No workflow has exclusion criteria, and V1 cannot add any */}
      <div className='nav nav-tabs mb-2' role='tablist' aria-label='Eligibility criteria'>
        {(['inclusion', 'exclusion'] as const).map((name) => (
          <button
            key={name}
            type='button'
            role='tab'
            aria-selected={tab === name}
            className={`nav-link ${tab === name ? 'active' : ''}`}
            onClick={() => setTab(name)}
          >
            {name === 'inclusion' ? 'Inclusion' : 'Exclusion'}
          </button>
        ))}
      </div>
      {tab === 'exclusion' ? (
        <p className='text-muted' role='tabpanel' data-testid='eligibility-exclusion'>
          This workflow has no exclusion criteria. Criteria cannot be added in this version.
        </p>
      ) : (
        <div role='tabpanel' data-testid='eligibility-inclusion'>
          <div className='fw-bold mb-1'>All must match</div>
          <div className='d-flex gap-2 mb-2' data-testid='eligibility-gender'>
            <span className='form-control-plaintext' style={{ width: 60 }}>
              Gender
            </span>
            <span className='form-control-plaintext'>
              {draft.eligibilityGender ? `= ${draft.eligibilityGender}` : 'Any'}
            </span>
            <span className='form-control-plaintext text-muted small'>(locked)</span>
          </div>
          {row('lower')}
          {row('upper')}
        </div>
      )}
      {canEdit && (
        <div className='d-flex gap-2 mt-2'>
          <button
            type='button'
            className='btn btn-outline-secondary btn-sm'
            disabled={busy || !changed}
            onClick={() => setLines(saved)}
          >
            Undo
          </button>
          {/* PRD V1 UC-06: autosave + the header's Save draft replace this button
          <button
            type='button'
            className='btn btn-primary btn-sm'
            data-testid='eligibility-save'
            disabled={busy || !changed}
            onClick={save}
          >
            Save eligibility to draft
          </button>
          */}
          <AutosaveStatus {...autosave} />
        </div>
      )}
    </section>
  );
};

export default DraftEligibilitySection;
