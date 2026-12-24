import DetailCard from '../../components/detailCard/DetailCard';
import { BUILT_IN_RULES } from './detailsRules';

/**
 * A read-only list of what the app also applies for the workflow, beyond what can be edited on this page (UHIS-3424).
 * The text is written by hand from the app code. Shown only with the builder off.
 * UHIS-4043: a DetailCard, like the Rules in the mobile app card the builder shows.
 */
const BuiltInRules = ({ rowKey }: { rowKey: string }): React.ReactElement => {
  const rules = BUILT_IN_RULES[rowKey] || [];
  return (
    <DetailCard header='Built-in rules'>
      <section data-testid='built-in-rules' className='px-1dot25 py-1'>
        <p className='fs-0dot875 charcoal-grey-text mb-0dot5'>
          What the app also applies for this workflow. These are not editable here.
        </p>
        {rules.length ? (
          <ul className='mb-0'>
            {rules.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
        ) : (
          <p className='fs-0dot875 charcoal-grey-text mb-0'>
            No other built-in rules are documented for this workflow.
          </p>
        )}
      </section>
    </DetailCard>
  );
};

export default BuiltInRules;
