import DetailCard from '../../components/detailCard/DetailCard';
import TextInput from '../../components/formFields/TextInput';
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

const BAND_LABELS = { fromMonth: 'From', toMonth: 'To', nextAtMonth: 'Next visit at' };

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
  <div className='col-lg-6'>
    <TextInput
      name={label}
      label={label}
      required={false}
      value={asText(value)}
      helpertext={note ? <span className='fs-0dot75 charcoal-grey-text'>{note}</span> : null}
      onChange={(e) => onChange(e.target.value)}
    />
  </div>
);

/**
 * Follow-up of step 1 (UHIS-3424): the visit rules (UHIS-3410) that belong to this row, as days and months the app uses to
 * decide when a visit is due and who is still in care. A rule left at its default is saved with the value shown.
 * Shown only with the builder off. UHIS-4043: a DetailCard with TextInput fields.
 */
const FollowUpSection = ({ rules, keys, onChange }: IProps): React.ReactElement | null => {
  const has = (key: string) => keys.includes(key) && key in rules;
  if (!keys.some((key) => key in rules)) {
    return null;
  }
  return (
    <DetailCard header='Follow-up'>
      <section data-testid='follow-up' className='px-1dot25 py-1'>
        <p className='fs-0dot875 charcoal-grey-text mb-0dot5'>
          Days and months the app uses to decide when a visit is due and who is still in care. A change reaches a
          handset the next time it syncs.
        </p>
        <div className='row g-0dot625'>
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
        </div>
        {has('childVisitSchedule') && (
          <div className='mt-1'>
            <div className='fw-bold'>Next child visit, by the child&apos;s age in months</div>
            <p className='fs-0dot75 charcoal-grey-text mb-0dot5'>
              Bands must be in order and not overlap. A child older than the last band gets no next-visit date.
            </p>
            {(rules.childVisitSchedule as IBand[]).map((band, i) => (
              // bands have no id: their place in the list is what they are (only the last can be removed)
              <div key={i} /* NOSONAR */ className='row g-0dot625 align-items-end mb-0dot5'>
                {(['fromMonth', 'toMonth', 'nextAtMonth'] as const).map((key) => (
                  <div key={key} className='col-lg-2 col-sm-4'>
                    <TextInput
                      name={`Band ${i + 1} ${key}`}
                      label={BAND_LABELS[key]}
                      required={false}
                      removeErrorContainer={true}
                      value={asText(band[key])}
                      onChange={(e) => onChange(setBand(rules, i, key, e.target.value))}
                    />
                  </div>
                ))}
                <div className='col-lg-4 col-sm-8 pb-0dot5 fs-0dot875'>{describeBand(band)}</div>
                <div className='col-auto'>
                  <button
                    type='button'
                    className='btn btn-link'
                    aria-label='Remove band'
                    onClick={() => onChange(removeBand(rules, i))}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
            <button type='button' className='btn secondary-btn' onClick={() => onChange(addBand(rules))}>
              Add band
            </button>
          </div>
        )}
      </section>
    </DetailCard>
  );
};

export default FollowUpSection;
