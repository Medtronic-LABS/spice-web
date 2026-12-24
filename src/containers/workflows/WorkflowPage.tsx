import { useEffect, useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';

import DetailCard from '../../components/detailCard/DetailCard';
import APPCONSTANTS from '../../constants/appConstants';
import { PROTECTED_ROUTES } from '../../constants/route';
import { setWorkflowTitle } from '../../store/common/actions';
import { useAppDispatch } from '../../store/hooks';
import { IClinicalForm } from '../../services/clinicalFormsAPI';
import toastCenter, { getErrorToastArgs } from '../../utils/toastCenter';
import { useHistoryCompat as useHistory } from '../../utils/routerCompat';
import { DraftSaverProvider } from './DraftSaver';
import QuestionRename from './QuestionRename';
import QuestionsList from './QuestionsList';
import Translations from './Translations';
import VersionBar from './VersionBar';
import { getWorkflowPermissions, WORKFLOW_KEYS } from '../../services/workflowVersionsAPI';
import WorkflowDetails from './WorkflowDetails';
import { buildRows, formLabel, formsOfDefs, IRowDef, IWorkflowRow, loadRowDefs } from './workflowRows';
import Tabs from '../../components/tabs/Tabs';
import tabStyles from '../../components/tabs/Tabs.module.scss';
import styles from './WorkflowBuilder.module.scss';

type Step = 'details' | 'questions' | 'translations';

const STEPS: { step: Step; label: string; route: string }[] = [
  { step: 'details', label: 'Workflow details', route: PROTECTED_ROUTES.workflowPage },
  { step: 'questions', label: 'Questions', route: PROTECTED_ROUTES.workflowQuestions },
  { step: 'translations', label: 'Translations', route: PROTECTED_ROUTES.workflowTranslations }
];

/**
 * The page of one workflow (UHIS-3423): a header (name, whether it is on, its id, what health workers see, its roles) and
 * three steps: Workflow details, Questions, Translations. Everything in the header is read-only. The steps still hold the
 * existing screens until UHIS-3424 (details), UHIS-3425 and UHIS-3426 (questions) and UHIS-3427 (translations) rebuild them.
 * UHIS-4043: the header is a DetailCard like the other summary pages, and the steps are the app's tabs.
 * @return {React.ReactElement}
 */
/** The step the address points at: Questions, Translations, or else Details. */
const stepOf = (pathname: string): Step => {
  if (pathname.endsWith('/questions')) {
    return 'questions';
  }
  return pathname.endsWith('/translations') ? 'translations' : 'details';
};

const WorkflowPage = (): React.ReactElement => {
  const history = useHistory();
  const dispatch = useAppDispatch();
  const { workflow = '' } = useParams<{ workflow: string }>();
  const { pathname, search } = useLocation();
  const [forms, setForms] = useState<IClinicalForm[]>([]);
  // the server's workflow list
  const [defs, setDefs] = useState<IRowDef[]>([]);
  const [loaded, setLoaded] = useState(false);
  // the question being edited: its form and section; the list is read again after the editor closes
  const [editing, setEditing] = useState<{ formType: string; family: string; fieldId: string } | undefined>();
  const [reloadKey, setReloadKey] = useState(0);
  // a translation saved on this page: only the version bar is read again. A new reloadKey would rebuild the translations
  // list and close the text the user is still typing in
  const [savedKey, setSavedKey] = useState(0);
  const [liveName, setLiveName] = useState('');
  // plain strings, not an object: the same language must not re-render the page (VersionBar reloads on a new onLoaded)
  const [languageCode, setLanguageCode] = useState<string | undefined>();
  const [languageName, setLanguageName] = useState<string | undefined>();
  // UHIS-3824: the user's Workflow Builder keys, and whether the builder is switched on
  // (config.version.enabled), and its workflows (the server's list); undefined while loading
  const [builder, setBuilder] = useState<{ enabled: boolean; keys: string[] } | undefined>();
  const permissions = builder?.keys;

  const current = stepOf(pathname);
  const formParam = new URLSearchParams(search).get('form');
  // UHIS-3832: the open visit tab of Step 2, in the address so it stays open after an edit
  const visitParam = new URLSearchParams(search).get('visit') || undefined;
  // a publish problem links here with ?edit=<question id> to open that question (PRD V1 UC-06)
  const editParam = new URLSearchParams(search).get('edit');

  // only while the builder is on, for whoever holds workflow.view
  const canOpen = !!builder?.enabled && builder.keys.includes(WORKFLOW_KEYS.VIEW);

  useEffect(() => {
    if (!canOpen) {
      return;
    }
    loadRowDefs()
      .then((rows) => ({ rows, found: formsOfDefs(rows) }))
      .then(({ rows, found }) => {
        setForms(found);
        setDefs(rows);
      })
      .catch((e) =>
        toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.OOPS, APPCONSTANTS.CLINICAL_FORMS_FETCH_ERROR))
      )
      .finally(() => setLoaded(true));
  }, [workflow, canOpen]);

  useEffect(() => {
    getWorkflowPermissions()
      .then(({ data }) => setBuilder({ enabled: data?.entity?.enabled === true, keys: data?.entityList || [] }))
      // a server without the builder
      .catch(() => setBuilder({ enabled: false, keys: [] }));
  }, []);

  useEffect(() => {
    if (editParam && formParam) {
      setEditing({ formType: formParam, family: '', fieldId: editParam });
    }
  }, [editParam, formParam]);

  // the server's workflow list groups the forms
  const found = buildRows(forms, defs).find((r) => r.key === workflow);
  // the workflow list's view-only forms (the summary forms in V1) are not shown or edited in this version
  const shown = found?.forms.filter((form) => !found.viewOnlyForms.includes(form.formType)) ?? [];
  const row: IWorkflowRow | undefined =
    found && shown.length ? { ...found, forms: shown, openFormType: shown[0].formType } : undefined;

  // UHIS-4043: the breadcrumb shows Workflows / <this workflow's name>
  const rowName = canOpen ? row?.name : undefined;
  useEffect(() => {
    if (rowName) {
      dispatch(setWorkflowTitle({ key: workflow, name: rowName }));
    }
  }, [dispatch, workflow, rowName]);

  const stepPath = (route: string) => route.replace(':workflow', encodeURIComponent(workflow));

  if (!builder) {
    // wait to know whether the builder is on
    return <div data-testid='workflow-page' />;
  }

  if (!canOpen) {
    return (
      <div data-testid='workflow-page'>
        <p className='fs-0dot875 charcoal-grey-text' data-testid='no-view-permission'>
          {builder.enabled
            ? 'You need the permission workflow.view to open this workflow.'
            : 'Workflows are not available right now.'}
        </p>
      </div>
    );
  }

  // UHIS-4043: no Back to Workflows button; the breadcrumb's Workflows link goes back to the list
  if (!row) {
    return (
      <div data-testid='workflow-page'>
        {loaded && <p className='fs-0dot875 charcoal-grey-text'>This workflow was not found.</p>}
      </div>
    );
  }

  const has = (key: string) => (permissions || []).includes(key);
  const canChange = has(WORKFLOW_KEYS.EDIT) || has(WORKFLOW_KEYS.TRANSLATE);

  // UHIS-3821: the published display name, else the name the app has always shown
  const shownAs = liveName || row.shownAs;
  const formType = row.forms.some((form) => form.formType === formParam) ? (formParam as string) : row.openFormType;

  const formTabs =
    row.forms.length > 1 ? (
      <Tabs
        tabs={row.forms.map((form) => ({ key: form.formType, label: formLabel(form.formType) }))}
        active={formType}
        onChange={(key) =>
          history.push(`${stepPath(PROTECTED_ROUTES.workflowQuestions)}?form=${encodeURIComponent(key)}`)
        }
        ariaLabel='Forms'
      />
    ) : undefined;

  return (
    // PRD V1 UC-06: the builder's sections autosave, and Save draft in the version bar saves them all
    <DraftSaverProvider>
      <div className='row g-0dot625' data-testid='workflow-page'>
        <div className='col-12'>
          <DetailCard header={row.name}>
            <>
              {/* PRD V1 hides the workflow ID and roles: only what health workers see is shown. Live / Draft is in the bar below */}
              {shownAs && (
                <div className='row gy-1 mt-0dot25 mx-0dot5'>
                  <div className='col-lg-4 col-sm-6'>
                    <div className='fs-0dot875 charcoal-grey-text'>Shown to health workers as</div>
                    <div className='primary-title text-ellipsis' data-testid='workflow-shown-as'>
                      {shownAs}
                    </div>
                  </div>
                </div>
              )}
              <div className='px-1dot25 pt-0dot75'>
                <VersionBar
                  workflowKey={workflow}
                  refreshKey={reloadKey + savedKey}
                  onChanged={() => setReloadKey((k) => k + 1)}
                  permissions={permissions}
                  onLoaded={(draft) => {
                    setLiveName(draft.liveDisplayName?.en || '');
                    setLanguageCode(draft.languageCode || undefined);
                    setLanguageName(draft.languageName || undefined);
                  }}
                  onEditDetails={() => history.push(stepPath(PROTECTED_ROUTES.workflowPage))}
                  appName={row.shownAs}
                />
              </div>
              <nav className={`nav ${tabStyles.tabs}`} aria-label='Workflow steps'>
                {STEPS.map(({ step, label, route }, index) => (
                  <span key={step} className='d-flex align-items-center'>
                    {index > 0 && (
                      <span className={styles.stepSeparator} aria-hidden='true'>
                        ›
                      </span>
                    )}
                    <button
                      type='button'
                      className={`${tabStyles.tab} ${current === step ? tabStyles.active : ''}`}
                      aria-current={current === step ? 'step' : undefined}
                      onClick={() =>
                        history.push(
                          stepPath(route) +
                            (step === 'questions' && row.forms.length > 1
                              ? `?form=${encodeURIComponent(formType)}`
                              : '')
                        )
                      }
                    >
                      {index + 1}. {label}
                    </button>
                  </span>
                ))}
              </nav>
            </>
          </DetailCard>
        </div>
        <div className='col-12'>
          {current === 'details' && (
            <WorkflowDetails
              row={row}
              workflowKey={workflow}
              permissions={permissions}
              refreshKey={reloadKey}
              onDraftSaved={() => setReloadKey((k) => k + 1)}
              onNext={() =>
                history.push(
                  stepPath(PROTECTED_ROUTES.workflowQuestions) +
                    (row.forms.length > 1 ? `?form=${encodeURIComponent(formType)}` : '')
                )
              }
            />
          )}
          {current === 'questions' && (
            <div data-testid='step-questions'>
              <QuestionsList
                key={formType}
                formType={formType}
                workflowKey={workflow}
                hiddenSections={row.viewOnlySections}
                visitTabs={row.visitTabs}
                visit={visitParam}
                onVisit={(v) =>
                  history.push(
                    `${stepPath(PROTECTED_ROUTES.workflowQuestions)}?form=${encodeURIComponent(formType)}&visit=${v}`
                  )
                }
                reloadKey={reloadKey}
                canEdit={canChange}
                onEdit={(family, fieldId) => setEditing({ formType, family, fieldId })}
                formTabs={formTabs}
              />
              {editing?.formType === formType && (
                // PRD V1: only the question name changes; it opens in a modal over the list (UHIS-4043)
                <QuestionRename
                  key={`${formType}-${editing.fieldId}`}
                  workflowKey={workflow}
                  formType={formType}
                  fieldId={editing.fieldId}
                  permissions={permissions}
                  languageCode={languageCode}
                  languageName={languageName}
                  // an autosave reads only the version bar again; the list behind the modal is read again on close
                  onSaved={() => setSavedKey((k) => k + 1)}
                  onDone={() => {
                    setEditing(undefined);
                    setReloadKey((k) => k + 1);
                    if (editParam) {
                      // opened from a publish problem: back to the plain questions step
                      history.push(
                        `${stepPath(PROTECTED_ROUTES.workflowQuestions)}?form=${encodeURIComponent(formType)}`
                      );
                    }
                  }}
                />
              )}
            </div>
          )}
          {current === 'translations' && (
            <Translations
              key={reloadKey}
              formTypes={row.forms.map((form) => form.formType)}
              workflowKey={workflow}
              onSaved={() => setSavedKey((k) => k + 1)}
              canEdit={canChange}
            />
          )}
        </div>
      </div>
    </DraftSaverProvider>
  );
};

export default WorkflowPage;
