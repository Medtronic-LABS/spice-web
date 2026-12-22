import { BUILT_IN_RULES } from './detailsRules';

/**
 * A read-only list of what the app also applies for the workflow, beyond what can be edited on this page (UHIS-3424).
 * The text is written by hand from the app code.
 */
const BuiltInRules = ({ rowKey }: { rowKey: string }): React.ReactElement => {
  const rules = BUILT_IN_RULES[rowKey] || [];
  return (
    <section data-testid='built-in-rules'>
      <h5>Built-in rules</h5>
      <p className='text-muted'>What the app also applies for this workflow. These are not editable here.</p>
      {rules.length ? (
        <ul>
          {rules.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
      ) : (
        <p className='text-muted'>No other built-in rules are documented for this workflow.</p>
      )}
    </section>
  );
};

export default BuiltInRules;
