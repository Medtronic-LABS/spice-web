import { useEffect, useMemo, useState } from 'react';

import DetailCard from '../../components/detailCard/DetailCard';
import APPCONSTANTS from '../../constants/appConstants';
import {
  getAllWorkflows,
  getWorkflowRules,
  ICondition,
  IClinicalWorkflow,
  IWorkflowRules,
  putConditions,
  putWorkflowRules
} from '../../services/workflowSettingsAPI';
import { WORKFLOW_KEYS } from '../../services/workflowVersionsAPI';
import toastCenter, { getErrorToastArgs } from '../../utils/toastCenter';
import { effectiveRules, Rules } from '../workflowSettings/visitRules';
import { editable } from '../workflowSettings/workflowConditions';
import AppRules from './AppRules';
import BuiltInRules from './BuiltInRules';
import DisplayNameSection from './DisplayNameSection';
import { useSaveAllDrafts } from './DraftSaver';
import DraftEligibilitySection from './DraftEligibilitySection';
import EligibilitySection from './EligibilitySection';
import FollowUpSection from './FollowUpSection';
import { FOLLOW_UP } from './detailsRules';
import { IWorkflowRow } from './workflowRows';
import { builderErrorText } from './builderErrors';

interface IProps {
  row: IWorkflowRow;
  onNext: () => void;
  /** Set when the Workflow Builder versions this workflow: the display name is then edited here (UHIS-3821). */
  workflowKey?: string;
  permissions?: string[];
  refreshKey?: number;
  /** Called after the display name was saved into the draft. */
  onDraftSaved?: () => void;
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/**
 * Step 1 of the workflow page (UHIS-3424): About (read-only), Eligibility, Follow-up and the read-only built-in rules.
 * Eligibility and the visit rules are saved through the same two admin APIs as the old Workflow Settings page, only
 * what changed; nothing about what the server stores is different.
 * UHIS-4043: each section is a DetailCard like the other admin pages, and the buttons are the app's own.
 */
const WorkflowDetails = ({
  row,
  onNext,
  workflowKey,
  permissions = [],
  refreshKey = 0,
  onDraftSaved = () => undefined
}: IProps): React.ReactElement => {
  const [workflow, setWorkflow] = useState<IClinicalWorkflow | undefined>();
  const [original, setOriginal] = useState<ICondition[]>([]);
  const [conditions, setConditions] = useState<ICondition[]>([]);
  const [rulesDoc, setRulesDoc] = useState<IWorkflowRules | undefined>();
  const [originalRules, setOriginalRules] = useState<Rules>({});
  const [rules, setRules] = useState<Rules>({});
  const [busy, setBusy] = useState(false);
  const saveAllDrafts = useSaveAllDrafts();
  // with the builder on, Step 1 changes need workflow.edit
  const canEditDraft = !!workflowKey && permissions.includes(WORKFLOW_KEYS.EDIT);

  // PRD V1 (out of scope 7): with the builder on, the follow-up schedule is not shown and stays as configured
  const followUp = workflowKey ? undefined : FOLLOW_UP[row.key];

  useEffect(() => {
    let cancelled = false;
    // with the builder on, eligibility comes from the draft (DraftEligibilitySection), never saved live from here
    if (row.workflowName && !workflowKey) {
      getAllWorkflows()
        .then(({ data }) => {
          const found = editable(data || []).find((w) => w.workflowName === row.workflowName);
          if (!cancelled && found) {
            setWorkflow(found);
            setOriginal(found.conditions || []);
            setConditions(found.conditions || []);
          }
        })
        .catch((e) =>
          toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.OOPS, APPCONSTANTS.WORKFLOW_SETTINGS_FETCH_ERROR))
        );
    }
    if (followUp) {
      getWorkflowRules()
        .then(({ data }) => {
          const found = (data?.entityList || []).find((w: IWorkflowRules) => w.workflow === followUp.workflow);
          if (!cancelled && found) {
            const effective = effectiveRules(found.rules, found.defaults);
            setRulesDoc(found);
            setOriginalRules(effective);
            setRules(effective);
          }
        })
        .catch((e) =>
          toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.OOPS, APPCONSTANTS.WORKFLOW_RULES_FETCH_ERROR))
        );
    }
    return () => {
      cancelled = true;
    };
  }, [row.key, row.workflowName, followUp, workflowKey]);

  const conditionsChanged = useMemo(() => !same(conditions, original), [conditions, original]);
  const rulesChanged = useMemo(() => !same(rules, originalRules), [rules, originalRules]);

  const discard = () => {
    setConditions(original);
    setRules(originalRules);
  };

  const save = async () => {
    setBusy(true);
    try {
      if (conditionsChanged && workflow) {
        await putConditions(workflow.id, conditions);
        setOriginal(conditions);
      }
      if (rulesChanged && followUp) {
        await putWorkflowRules(followUp.workflow, rules);
        setOriginalRules(rules);
      }
      toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.WORKFLOW_SETTINGS_SAVE_SUCCESS);
    } catch (e) {
      toastCenter.error(...getErrorToastArgs(e as Error, APPCONSTANTS.OOPS, APPCONSTANTS.WORKFLOW_SETTINGS_SAVE_ERROR));
    } finally {
      setBusy(false);
    }
  };

  /**
   * PRD V1 UC-02 step 6 with UC-06: every change already autosaves; Save details saves what has not been saved yet, says
   * "Details saved." and goes on to Step 2. Discard changes (6.2) goes to Step 2 without saving what is still pending.
   */
  const saveDetails = async () => {
    setBusy(true);
    try {
      await saveAllDrafts();
      onDraftSaved();
      toastCenter.success('Details saved.', 'Publish the workflow to send it to the phones.');
      onNext();
    } catch (e: any) {
      toastCenter.error('Details not saved', builderErrorText(e, APPCONSTANTS.WORKFLOW_SETTINGS_SAVE_ERROR));
    } finally {
      setBusy(false);
    }
  };

  // without the builder: the workflow's own conditions, or a note for a form that has no workflow
  const eligibilityWithoutBuilder = row.workflowName ? (
    workflow && <EligibilitySection all={conditions} rowKey={row.key} onChange={setConditions} />
  ) : (
    <DetailCard header='Eligibility'>
      <section data-testid='eligibility' className='px-1dot25 py-1'>
        <p className='fs-0dot875 charcoal-grey-text mb-0'>
          Not set: this form has no workflow of its own, so it is shown to every member.
        </p>
      </section>
    </DetailCard>
  );

  // a label and its value, as the summary pages show them
  const fact = (label: string, value: React.ReactNode, testId?: string) => (
    <div className='col-lg-4 col-sm-6'>
      <div className='fs-0dot875 charcoal-grey-text'>{label}</div>
      <div className='primary-title' data-testid={testId}>
        {value}
      </div>
    </div>
  );

  return (
    <div className='d-flex flex-column gap-0dot625' data-testid='step-details'>
      <DetailCard header='About this workflow'>
        <div className='row gy-1 mt-0dot25 mb-1dot25 mx-0dot5' data-testid='about'>
          {fact('Workflow name', row.name)}
          {/* PRD V1 hides the workflow ID, roles and frequency: shown only while the builder is off */}
          {!workflowKey && (
            <>
              {fact(
                'Workflow ID',
                <>
                  <code>{row.openFormType}</code>{' '}
                  <span className='charcoal-grey-text'>(permanent: reports and other workflows use it)</span>
                </>,
                'about-workflow-id'
              )}
              {fact('Display name', row.shownAs ?? 'Not shown as a tile')}
              {fact('User roles', row.roleLabels.length ? row.roleLabels.join(', ') : 'Not set', 'about-roles')}
              {fact('How often it is filled', 'Set by the app for now: see Built-in rules below.', 'about-frequency')}
            </>
          )}
        </div>
      </DetailCard>
      {workflowKey && (
        <DisplayNameSection
          workflowKey={workflowKey}
          appName={row.shownAs}
          permissions={permissions}
          refreshKey={refreshKey}
          onSaved={onDraftSaved}
        />
      )}
      {workflowKey ? (
        // UHIS-3822: with the builder on, ages are edited in the draft and go live on Publish
        <DraftEligibilitySection
          workflowKey={workflowKey}
          permissions={permissions}
          refreshKey={refreshKey}
          onSaved={onDraftSaved}
        />
      ) : (
        eligibilityWithoutBuilder
      )}
      {followUp && rulesDoc && <FollowUpSection rules={rules} keys={followUp.keys} onChange={setRules} />}
      {/* PRD V1 AC-04: with the builder on, the app's own rules are listed read-only with their day counts */}
      {workflowKey ? (
        <AppRules workflowKey={workflowKey} rules={row.appRules} inputs={row.appInputs} />
      ) : (
        <BuiltInRules rowKey={row.key} />
      )}
      <div className='d-flex align-items-center gap-0dot75'>
        {!workflowKey && (
          <button
            type='button'
            className='btn secondary-btn'
            disabled={!conditionsChanged && !rulesChanged}
            onClick={discard}
          >
            Discard changes
          </button>
        )}
        {canEditDraft && (
          // leaving Step 1 drops what has not been autosaved yet; what is already in the draft stays
          <button type='button' className='btn secondary-btn' disabled={busy} onClick={onNext}>
            Discard changes
          </button>
        )}
        <span className='fs-0dot875 charcoal-grey-text ms-auto' data-testid='next-hint'>
          Questions are on the next step.
        </span>
        <button type='button' className='btn secondary-btn' onClick={onNext}>
          Next: questions ›
        </button>
        {canEditDraft && (
          <button type='button' className='btn primary-btn' disabled={busy} onClick={saveDetails}>
            Save details
          </button>
        )}
        {/* with the builder off, Save details saves eligibility and visit rules live, as the old settings page did */}
        {!workflowKey && (
          <button
            type='button'
            className='btn primary-btn'
            disabled={busy || (!conditionsChanged && !rulesChanged)}
            onClick={save}
          >
            Save details
          </button>
        )}
      </div>
    </div>
  );
};

export default WorkflowDetails;
