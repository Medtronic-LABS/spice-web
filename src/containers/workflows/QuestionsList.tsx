import { useEffect, useMemo, useState } from 'react';

import Loader from '../../components/loader/Loader';
import APPCONSTANTS from '../../constants/appConstants';
import { loadForm } from '../../services/workflowVersionsAPI';
import toastCenter, { getErrorToastArgs } from '../../utils/toastCenter';
import { buildSections, forVisit, hasVisitMarks, visitsOf } from './questionRows';
import { IVisitTab } from './workflowRows';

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

const QuestionsList = ({
  formType,
  workflowKey,
  hiddenSections = NONE,
  visitTabs = NO_TABS,
  visit,
  onVisit,
  reloadKey,
  onEdit,
  canEdit = true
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

  if (!layout) {
    return <Loader />;
  }
  const total = sections.reduce((sum, section) => sum + section.rows.length, 0);

  return (
    <div data-testid='questions-list'>
      {openVisit && (
        <div className='d-flex gap-2 mb-2' role='tablist' aria-label='Visits' data-testid='visit-tabs'>
          {visitTabs.map(({ key, name }) => (
            <button
              key={key}
              type='button'
              role='tab'
              aria-selected={key === openVisit}
              className={`btn btn-sm ${key === openVisit ? 'btn-primary' : 'btn-outline-secondary'}`}
              onClick={() => onVisit?.(key)}
            >
              {name}
            </button>
          ))}
        </div>
      )}
      <p className='text-muted' data-testid='questions-summary'>
        {total} question{total === 1 ? '' : 's'} in {sections.length} section{sections.length === 1 ? '' : 's'}.
        {v1
          ? ' Only the display name of a question can change.'
          : ' Questions cannot be added, removed or renamed here.'}
        {openVisit && ' A question asked on every visit is in every tab and has one name.'}
      </p>
      {sections.map((section) => (
        <section key={section.id} className='mb-4' data-testid='question-section'>
          <div className='d-flex align-items-baseline gap-2 border-bottom pb-1 mb-1'>
            <h6 className='m-0'>{section.title}</h6>
            <span className='text-muted'>
              {section.rows.length} question{section.rows.length === 1 ? '' : 's'}
            </span>
          </div>
          {section.rows.map((row) => (
            <div key={row.id} className='d-flex gap-3 py-2 border-bottom align-items-start' data-testid='question-row'>
              <span className='text-muted text-end' style={{ width: 28 }}>
                {row.number}
              </span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className='fw-bold'>{row.label}</div>
                <div className='text-muted'>
                  <code>{row.id}</code>
                </div>
                {!v1 && row.shownWhen && (
                  <div className='text-muted' data-testid='question-shown-when'>
                    {row.shownWhen}
                  </div>
                )}
              </div>
              <span style={{ width: 150 }} data-testid='question-type'>
                {row.type}
                {row.unit ? ` · ${row.unit}` : ''}
              </span>
              <span className='d-flex flex-wrap gap-1' style={{ width: 220 }} data-testid='question-tags'>
                {row.required && <span className='badge bg-light text-dark border'>Required</span>}
                {someVisitsOnly.has(row.id) && (
                  <span className='badge bg-light text-dark border' data-testid='question-visit-only'>
                    {someVisitsOnly.get(row.id)}
                  </span>
                )}
                {row.hiddenByDefault && !row.shownByApp && (
                  <span className='badge bg-light text-dark border'>Hidden until shown</span>
                )}
                {row.shownByApp && (
                  <span
                    className='badge bg-light text-dark border'
                    title='The form marks it hidden and no answer shows it; the app decides when to show it (for example camp date and SK/SS for FO and PO).'
                  >
                    Shown by the app
                  </span>
                )}
                {!v1 && row.hasHint && <span className='badge bg-light text-dark border'>Help text</span>}
                {row.controls > 0 && (
                  <span className='badge bg-light text-dark border'>
                    Controls {row.controls} question{row.controls === 1 ? '' : 's'}
                  </span>
                )}
              </span>
              {canEdit && (
                <button
                  type='button'
                  className='btn btn-link'
                  aria-label={`Edit ${row.label}`}
                  onClick={() => onEdit(row.family, row.id)}
                >
                  Edit
                </button>
              )}
            </div>
          ))}
        </section>
      ))}
    </div>
  );
};

export default QuestionsList;
