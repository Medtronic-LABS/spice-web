import { ICondition } from '../../services/workflowSettingsAPI';
import { addRuleWith, GENDERS, removeRule, setField, toAge, yearsMonths } from '../workflowSettings/workflowConditions';
import { eligibilitySentence, newRuleFor, rowRules, SHARED_WITH } from './detailsRules';

interface IProps {
  /** Every eligibility rule of the workflow; the section shows the ones of this row. */
  all: ICondition[];
  rowKey: string;
  onChange: (next: ICondition[]) => void;
}

/**
 * Eligibility of step 1 (UHIS-3424): who sees the workflow, as the prototype's sentence with an Inclusion list of rules.
 * The rules are the age range (in months) and gender the server already validates (no overlap); exclusion, groups and
 * other parameters come in a later pass. Edits go back to the workflow's full list so nothing else on it is lost.
 */
const EligibilitySection = ({ all, rowKey, onChange }: IProps): React.ReactElement => {
  const rules = rowRules(all, rowKey);
  const edit = (index: number, key: keyof ICondition, value: unknown) => onChange(setField(all, index, key, value));
  return (
    <section data-testid='eligibility'>
      <h5>Eligibility</h5>
      <p className='mb-2' data-testid='eligibility-sentence'>
        {eligibilitySentence(rules.map(({ rule }) => rule))}
      </p>
      {SHARED_WITH[rowKey] && rules.some(({ rule }) => !rule.subModule) && (
        <p className='text-muted'>
          A rule without a sub-module is shared with {SHARED_WITH[rowKey]}: changing it changes both.
        </p>
      )}
      <div className='fw-bold mb-1'>Inclusion ({rules.length})</div>
      {rules.map(({ rule, index }, position) => (
        <div key={index} className='d-flex gap-2 mb-2 align-items-start' data-testid='eligibility-rule'>
          <div style={{ width: 140 }}>
            <select
              aria-label={`Gender of rule ${position + 1}`}
              className='form-select'
              value={rule.gender || ''}
              onChange={(e) => edit(index, 'gender', e.target.value)}
            >
              <option value=''>Not set</option>
              {GENDERS.map((g) => (
                <option key={g.value} value={g.value}>
                  {g.label}
                </option>
              ))}
            </select>
          </div>
          <div style={{ width: 150 }}>
            <input
              aria-label={`Min age of rule ${position + 1}`}
              className='form-control'
              placeholder='Min age (months)'
              value={rule.minAge ?? ''}
              onChange={(e) => edit(index, 'minAge', toAge(e.target.value))}
            />
            <small className='text-muted'>{yearsMonths(rule.minAge)}</small>
          </div>
          <div style={{ width: 150 }}>
            <input
              aria-label={`Max age of rule ${position + 1}`}
              className='form-control'
              placeholder='No limit'
              value={rule.maxAge ?? ''}
              onChange={(e) => edit(index, 'maxAge', toAge(e.target.value))}
            />
            <small className='text-muted'>{yearsMonths(rule.maxAge)}</small>
          </div>
          <button
            type='button'
            className='btn btn-link'
            aria-label={`Remove rule ${position + 1}`}
            onClick={() => onChange(removeRule(all, index))}
          >
            Remove
          </button>
        </div>
      ))}
      <button
        type='button'
        className='btn btn-link ps-0'
        onClick={() => onChange(addRuleWith(all, newRuleFor(rowKey)))}
      >
        Add rule
      </button>
      <p className='text-muted mb-0'>
        Ages are in months: a rule covers the minimum up to, but not including, the maximum; a blank maximum means no
        upper limit. Two rules for the same gender cannot cover the same ages.
      </p>
    </section>
  );
};

export default EligibilitySection;
