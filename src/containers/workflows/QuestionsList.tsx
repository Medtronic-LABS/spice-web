import { useEffect, useMemo, useState } from 'react';

import CustomTable from '../../components/customTable/CustomTable';
import DetailCard from '../../components/detailCard/DetailCard';
import Loader from '../../components/loader/Loader';
import APPCONSTANTS from '../../constants/appConstants';
import { loadForm } from '../../services/workflowVersionsAPI';
import toastCenter, { getErrorToastArgs } from '../../utils/toastCenter';
import { buildSections, forVisit, hasVisitMarks, IQuestionRow, visitsOf } from './questionRows';
import { IVisitTab } from './workflowRows';
import Tabs from '../../components/tabs/Tabs';
import styles from './WorkflowBuilder.module.scss';

const NONE: string[] = [];
const NO_TABS: IVisitTab[] = [];

interface IProps {
  formType: string;
  /** The workflow being built: a versioned one shows its draft (UHIS-3819). */
  workflowKey?: string;
  /**
   * The workflow's view-only sections (from the workflow list, e.g. Cataract's referral): not shown with the builder on.
   * They stay in the form, so the phone still shows them; Phase 3 (builder off) still lists them.
   */
  hiddenSections?: string[];
  /**
   * UHIS-3832: the workflow's visit tabs, in order (any number). With the builder on and a form that marks some
   * questions for some visits, the list is split into these tabs; an unmarked question is in every tab.
   */
  visitTabs?: IVisitTab[];
  /** The open visit tab's key (the first tab when unset); kept by the page so it stays open after an edit. */
  visit?: string;
  onVisit?: (visit: string) => void;
  /** Changes when the list should be read again (after an edit was saved). */
  reloadKey: number;
  /** Opens the field editor on the section of the question. */
  onEdit: (family: string, fieldId: string) => void;
  /** False hides Edit (UHIS-3824: the user has neither workflow.edit nor workflow.translate). */
  canEdit?: boolean;
  /** The page's form tabs, shown at the top of the Questions card when the workflow has several forms. */
  formTabs?: React.ReactNode;
}

/**
 * The questions of a form as the prototype shows them (UHIS-3425): sections with a question count, and one row per question:
 * number, label and key, type and unit, tags (Required, Hint, Hidden by default, Controls N questions) and a "Shown when ..."
 * sentence. Read-only; Edit opens the existing field editor on that question's section.
 * With the builder on (a workflowKey is given) V1 shows no notes or rules: no "Shown when ...", no Help text tag, and no
 * hiddenSections.
 */
/** The visit tab to show: the one asked for when the form has it, else the first; none when the form has no tabs. */
const openTab = (tabs: string[], visit: string | undefined): string | undefined => {
  if (!tabs.length) {
    return undefined;
  }
  return visit && tabs.includes(visit) ? visit : tabs[0];
};

/** The form's sections, for the open visit tab only when one is open; none while the form loads. */
const sectionsOf = (layout: any[] | undefined, openVisit: string | undefined) => {
  if (!layout) {
    return [];
  }
  return buildSections(openVisit ? forVisit(layout, openVisit) : layout);
};

/** Cell renderers for the questions table, at module scope so they are not rebuilt on every render (SonarQube
 * S6478). CustomTable calls a cellFormatter, so these are plain functions returning JSX, not components. */
const questionNameCell = (v1: boolean) => (row: IQuestionRow) => (
  <>
    <div data-testid='question-name'>{row.label}</div>
    <div className={styles.questionKey}>{row.id}</div>
    {!v1 && row.shownWhen && (
      <div className={styles.questionKey} data-testid='question-shown-when'>
        {row.shownWhen}
      </div>
    )}
  </>
);

const questionTypeCell = (row: IQuestionRow) => (
  <span data-testid='question-type'>
    {row.type}
    {row.unit ? ` · ${row.unit}` : ''}
  </span>
);

const QuestionsList = ({
  formType,
  workflowKey,
  hiddenSections = NONE,
  visitTabs = NO_TABS,
  visit,
  onVisit,
  reloadKey,
  onEdit,
  canEdit = true,
  formTabs
}: IProps): React.ReactElement => {
  const [layout, setLayout] = useState<any[] | undefined>();

  useEffect(() => {
    let cancelled = false;
    setLayout(undefined);
    loadForm(workflowKey, formType)
      .then(({ data }) => {
        if (!cancelled) {
          setLayout(JSON.parse(data.entity.formInput)?.formLayout || []);
        }
      })
      .catch((e) =>
        toastCenter.error(...getErrorToastArgs(e as Error, APPCONSTANTS.OOPS, APPCONSTANTS.CLINICAL_FORM_FETCH_ERROR))
      );
    return () => {
      cancelled = true;
    };
  }, [formType, workflowKey, reloadKey]);

  const v1 = !!workflowKey;
  const tabKeys = visitTabs.map((t) => t.key);
  const tabs = v1 && layout && hasVisitMarks(layout, tabKeys) ? tabKeys : NONE;
  const openVisit = openTab(tabs, visit);
  // the questions of the open tab asked on some visits only, with the tabs they are in, for their tag
  const someVisitsOnly = useMemo(() => {
    const out = new Map<string, string>();
    (layout || []).forEach((e) => {
      const marked = tabs.filter((k) => visitsOf(e).includes(k));
      if (openVisit && marked.includes(openVisit) && marked.length < tabs.length) {
        const names = visitTabs.filter((t) => marked.includes(t.key)).map((t) => t.name);
        out.set(String(e.id), marked.length === 1 ? 'This visit only' : `Only on ${names.join(', ')}`);
      }
    });
    return out;
  }, [layout, openVisit, tabs, visitTabs]);
  const sections = useMemo(
    () =>
      sectionsOf(layout, openVisit).filter(
        (section) => (!v1 || !hiddenSections.includes(section.id)) && (!openVisit || section.rows.length > 0)
      ),
    [layout, v1, hiddenSections, openVisit]
  );

  /** The question's tags as chips: Required, which visits, hidden until shown, help text, what it controls. */
  const questionTags = (row: IQuestionRow): React.ReactElement => (
    <span className={styles.chipGroup} data-testid='question-tags'>
      {row.required && <span className={styles.chip}>Required</span>}
      {someVisitsOnly.has(row.id) && (
        <span className={styles.chip} data-testid='question-visit-only'>
          {someVisitsOnly.get(row.id)}
        </span>
      )}
      {row.hiddenByDefault && !row.shownByApp && <span className={styles.chip}>Hidden until shown</span>}
      {row.shownByApp && (
        <span
          className={styles.chip}
          title='The form marks it hidden and no answer shows it; the app decides when to show it (for example camp date and SK/SS for FO and PO).'
        >
          Shown by the app
        </span>
      )}
      {!v1 && row.hasHint && <span className={styles.chip}>Help text</span>}
      {row.controls > 0 && (
        <span className={styles.chip}>
          Controls {row.controls} question{row.controls === 1 ? '' : 's'}
        </span>
      )}
    </span>
  );

  const total = sections.reduce((sum, section) => sum + section.rows.length, 0);

  return (
    <div className='row g-0dot625' data-testid='questions-list'>
      <div className='col-12'>
        <DetailCard header='Questions'>
          <>
            {formTabs}
            {openVisit && (
              <Tabs
                tabs={visitTabs.map(({ key, name }) => ({ key, label: name }))}
                active={openVisit}
                onChange={(key) => onVisit?.(key)}
                ariaLabel='Visits'
                data-testid='visit-tabs'
              />
            )}
            {layout ? (
              <p className='px-1dot25 py-0dot75 mb-0 fs-0dot875 charcoal-grey-text' data-testid='questions-summary'>
                {total} question{total === 1 ? '' : 's'} in {sections.length} section{sections.length === 1 ? '' : 's'}.
                {v1
                  ? ' Only the display name of a question can change.'
                  : ' Questions cannot be added, removed or renamed here.'}
                {openVisit && ' A question asked on every visit is in every tab and has one name.'}
              </p>
            ) : (
              <div className='py-1dot5'>
                <Loader isFullScreen={false} />
              </div>
            )}
          </>
        </DetailCard>
      </div>
      {sections.map((section) => (
        <div key={section.id} className='col-12' data-testid='question-section'>
          <DetailCard
            header={`${section.title} · ${section.rows.length} question${section.rows.length === 1 ? '' : 's'}`}
          >
            <CustomTable
              rowData={section.rows}
              columnsDef={[
                { id: 1, name: 'number', label: '#', width: '6%' },
                {
                  id: 2,
                  name: 'label',
                  label: 'Question',
                  width: '40%',
                  cellFormatter: questionNameCell(v1)
                },
                {
                  id: 3,
                  name: 'type',
                  label: 'Type',
                  width: '18%',
                  cellFormatter: questionTypeCell
                },
                {
                  id: 4,
                  name: 'tags',
                  label: 'Tags',
                  cellFormatter: (row: IQuestionRow) => questionTags(row)
                }
              ]}
              isEdit={canEdit}
              isDelete={false}
              onRowEdit={(row: IQuestionRow) => onEdit(row.family, row.id)}
              noDataText='No questions in this section.'
            />
          </DetailCard>
        </div>
      ))}
    </div>
  );
};

export default QuestionsList;
