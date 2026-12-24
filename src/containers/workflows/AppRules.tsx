import { useEffect, useState } from 'react';

import DetailCard from '../../components/detailCard/DetailCard';
import { getWorkflowRules } from '../../services/workflowSettingsAPI';
import { appRules, IRuleValues, needsValues, valuesOf } from './appRuleTexts';

/**
 * PRD V1 AC-04: with the builder on, the rules that stay in the app's code are listed read-only below the criteria.
 * The texts are the workflow's `appRules` / `appInputs` in the server's workflow_catalog table. The day counts are the
 * ones the phones use (GET /workflow-rules); if they cannot be read, no numbers are guessed.
 */
interface IAppRulesProps {
  workflowKey: string;
  /** The rules in words, with {rule} placeholders for the visit rules' values. */
  rules: string[];
  /** What those rules read from the member's records. */
  inputs: string[];
}

const AppRules = ({ workflowKey, rules: templates, inputs }: IAppRulesProps): React.ReactElement | null => {
  const [values, setValues] = useState<IRuleValues | undefined>();
  const [failed, setFailed] = useState(false);
  const needed = needsValues(templates);

  useEffect(() => {
    let cancelled = false;
    setFailed(false);
    if (needed) {
      getWorkflowRules()
        .then(({ data }) => {
          const found = valuesOf(data?.entityList || []);
          if (!cancelled) {
            setValues(found);
            setFailed(!appRules(templates, found));
          }
        })
        .catch(() => !cancelled && setFailed(true));
    }
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workflowKey, needed]);

  const rules = appRules(templates, values) || [];
  if (!rules.length && !failed) {
    return null;
  }
  return (
    <DetailCard header='Rules in the mobile app'>
      <section data-testid='app-rules' className='px-1dot25 py-1'>
        <p className='fs-0dot875 charcoal-grey-text mb-0dot5'>
          The app also applies these rules. They are read-only in this version.
        </p>
        {failed ? (
          <p className='text-danger'>These rules could not be loaded. Reload the page to try again.</p>
        ) : (
          <ul>
            {rules.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
        )}
        {/* PRD V1 4.4: what those rules read from the member's records; read-only, nothing here is configured */}
        {inputs.length > 0 && (
          <div data-testid='app-rule-inputs'>
            <h6 className='mb-0dot25'>Inputs these rules use</h6>
            <p className='fs-0dot875 charcoal-grey-text mb-0dot25'>
              Read-only. They come from the member&apos;s records in the app.
            </p>
            <ul className='mb-0'>
              {inputs.map((input) => (
                <li key={input}>{input}</li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </DetailCard>
  );
};

export default AppRules;
