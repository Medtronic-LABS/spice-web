import { Form } from 'react-final-form';

import DetailCard from '../../components/detailCard/DetailCard';
import SelectInput from '../../components/formFields/SelectInput';
import TextInput from '../../components/formFields/TextInput';
import { ICondition } from '../../services/workflowSettingsAPI';
import { addRuleWith, GENDERS, removeRule, setField, toAge, yearsMonths } from '../workflowSettings/workflowConditions';
import { eligibilitySentence, newRuleFor, rowRules, SHARED_WITH } from './detailsRules';

interface IProps {
  /** Every eligibility rule of the workflow; the section shows the ones of this row. */
  all: ICondition[];
  rowKey: string;
  onChange: (next: ICondition[]) => void;
}

interface IOption {
  label: string;
  value: string;
}

/**
 * Eligibility of step 1 (UHIS-3424): who sees the workflow, as the prototype's sentence with an Inclusion list of rules.
 * The rules are the age range (in months) and gender the server already validates (no overlap); exclusion, groups and
 * other parameters come in a later pass. Edits go back to the workflow's full list so nothing else on it is lost.
 * Shown only with the builder off. UHIS-4043: a DetailCard with SelectInput and TextInput fields.
 */
const EligibilitySection = ({ all, rowKey, onChange }: IProps): React.ReactElement => {
  const rules = rowRules(all, rowKey);
  const edit = (index: number, key: keyof ICondition, value: unknown) => onChange(setField(all, index, key, value));
  const ageHint = (months?: number | null) => (
    <span className='fs-0dot75 charcoal-grey-text'>{yearsMonths(months)}</span>
  );
  return (
    <DetailCard header='Eligibility'>
      {/* SelectInput needs a react-final-form form around it; the rules stay in the page's own state */}
      <Form
        onSubmit={() => undefined}
        render={() => (
          <section data-testid='eligibility' className='px-1dot25 py-1'>
            <p className='primary-title mb-0dot5' data-testid='eligibility-sentence'>
              {eligibilitySentence(rules.map(({ rule }) => rule))}
            </p>
            {SHARED_WITH[rowKey] && rules.some(({ rule }) => !rule.subModule) && (
              <p className='fs-0dot875 charcoal-grey-text mb-0dot5'>
                A rule without a sub-module is shared with {SHARED_WITH[rowKey]}: changing it changes both.
              </p>
            )}
            <div className='fw-bold mb-0dot5'>Inclusion ({rules.length})</div>
            {rules.map(({ rule, index }, position) => (
              <div key={index} className='row g-0dot625 align-items-start mb-0dot5' data-testid='eligibility-rule'>
                <div className='col-lg-3 col-sm-4'>
                  <SelectInput
                    label={`Gender of rule ${position + 1}`}
                    showOnlyDropdown={true}
                    required={false}
                    placeholder='Not set'
                    input={undefined}
                    options={GENDERS}
                    value={GENDERS.find((g: IOption) => g.value === rule.gender) ?? (null as unknown as IOption)}
                    isModel={true}
                    onChange={(next: IOption | null) => edit(index, 'gender', next?.value ?? '')}
                  />
                </div>
                <div className='col-lg-3 col-sm-4'>
                  <TextInput
                    name={`Min age of rule ${position + 1}`}
                    isShowLabel={false}
                    required={false}
                    placeholder='Min age (months)'
                    value={rule.minAge ?? ''}
                    helpertext={ageHint(rule.minAge)}
                    onChange={(e) => edit(index, 'minAge', toAge(e.target.value))}
                  />
                </div>
                <div className='col-lg-3 col-sm-4'>
                  <TextInput
                    name={`Max age of rule ${position + 1}`}
                    isShowLabel={false}
                    required={false}
                    placeholder='No limit'
                    value={rule.maxAge ?? ''}
                    helpertext={ageHint(rule.maxAge)}
                    onChange={(e) => edit(index, 'maxAge', toAge(e.target.value))}
                  />
                </div>
                <div className='col-auto'>
                  <button
                    type='button'
                    className='btn btn-link'
                    aria-label={`Remove rule ${position + 1}`}
                    onClick={() => onChange(removeRule(all, index))}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
            <button
              type='button'
              className='btn secondary-btn mb-0dot5'
              onClick={() => onChange(addRuleWith(all, newRuleFor(rowKey)))}
            >
              Add rule
            </button>
            <p className='fs-0dot75 charcoal-grey-text mb-0'>
              Ages are in months: a rule covers the minimum up to, but not including, the maximum; a blank maximum means
              no upper limit. Two rules for the same gender cannot cover the same ages.
            </p>
          </section>
        )}
      />
    </DetailCard>
  );
};

export default EligibilitySection;
