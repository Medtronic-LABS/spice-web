import {
  addBand,
  describeBand,
  IBand,
  removeBand,
  Rules,
  setAncWait,
  setBand,
  setRule
} from '../workflowSettings/visitRules';
import { asText } from '../../utils/jsonCopy';

interface IProps {
  /** The rules in force for the workflow: stored values with the defaults for what is not stored. */
  rules: Rules;
  /** Which rules this row shows. */
  keys: string[];
  onChange: (next: Rules) => void;
}

const Num = ({
  label,
  value,
  onChange,
  note
}: {
  label: string;
  value: unknown;
  onChange: (v: string) => void;
  note?: string;
}) => (
  <div className='mb-2' style={{ maxWidth: 420 }}>
    <label className='form-label mb-0'>{label}</label>
    <input
      aria-label={label}
      className='form-control'
      value={asText(value)}
      onChange={(e) => onChange(e.target.value)}
    />
    {note && <small className='text-muted'>{note}</small>}
  </div>
);

/**
 * Follow-up of step 1 (UHIS-3424): the visit rules (UHIS-3410) that belong to this row, as days and months the app uses to
 * decide when a visit is due and who is still in care. A rule left at its default is saved with the value shown.
 */
const FollowUpSection = ({ rules, keys, onChange }: IProps): React.ReactElement | null => {
  const has = (key: string) => keys.includes(key) && key in rules;
  if (!keys.some((key) => key in rules)) {
    return null;
  }
  return (
    <section data-testid='follow-up'>
      <h5>Follow-up</h5>
      <p className='text-muted'>
        Days and months the app uses to decide when a visit is due and who is still in care. A change reaches a handset
        the next time it syncs.
      </p>
      {has('ancRevisitDays') && (
        <>
          <Num
            label='ANC: days before the ANC menu opens again'
            value={rules.ancRevisitDays?.normal}
            onChange={(v) => onChange(setAncWait(rules, 'normal', v))}
          />
          <Num
            label='ANC: the same wait after a high-risk visit'
            value={rules.ancRevisitDays?.highRisk}
            note='Cannot be longer than the normal wait.'
            onChange={(v) => onChange(setAncWait(rules, 'highRisk', v))}
          />
        </>
      )}
      {has('postnatalWindowDays') && (
        <Num
          label='Days after delivery a mother counts as postnatal'
          value={rules.postnatalWindowDays}
          onChange={(v) => onChange(setRule(rules, 'postnatalWindowDays', v))}
        />
      )}
      {has('overdueGraceDays') && (
        <Num
          label='Days past the due date a pregnancy stays active'
          value={rules.overdueGraceDays}
          onChange={(v) => onChange(setRule(rules, 'overdueGraceDays', v))}
        />
      )}
      {has('lmpThresholdDays') && (
        <Num
          label='Days since the last period a registration needs'
          value={rules.lmpThresholdDays}
          onChange={(v) => onChange(setRule(rules, 'lmpThresholdDays', v))}
        />
      )}
      {has('childVisitSchedule') && (
        <div className='mb-2'>
          <div className='fw-bold'>Next child visit, by the child&apos;s age in months</div>
          <small className='text-muted'>
            Bands must be in order and not overlap. A child older than the last band gets no next-visit date.
          </small>
          {(rules.childVisitSchedule as IBand[]).map((band, i) => (
            // bands have no id: their place in the list is what they are (only the last can be removed)
            <div key={i} /* NOSONAR */ className='d-flex gap-2 mb-2 align-items-start mt-2'>
              {(['fromMonth', 'toMonth', 'nextAtMonth'] as const).map((key) => (
                <div key={key} style={{ width: 130 }}>
                  <input
                    aria-label={`Band ${i + 1} ${key}`}
                    className='form-control'
                    value={asText(band[key])}
                    onChange={(e) => onChange(setBand(rules, i, key, e.target.value))}
                  />
                  <small className='text-muted'>
                    {{ fromMonth: 'From', toMonth: 'To', nextAtMonth: 'Next visit at' }[key]}
                  </small>
                </div>
              ))}
              <span className='pt-2' style={{ width: 360 }}>
                {describeBand(band)}
              </span>
              <button
                type='button'
                className='btn btn-link'
                aria-label='Remove band'
                onClick={() => onChange(removeBand(rules, i))}
              >
                Remove
              </button>
            </div>
          ))}
          <button type='button' className='btn btn-link ps-0' onClick={() => onChange(addBand(rules))}>
            Add band
          </button>
        </div>
      )}
    </section>
  );
};

export default FollowUpSection;
