import { useEffect, useRef, useState } from 'react';

import DetailCard from '../../components/detailCard/DetailCard';
import TextInput from '../../components/formFields/TextInput';
import {
  getWorkflowDraft,
  IDisplayName,
  IWorkflowDraft,
  MAX_DISPLAY_NAME,
  saveWorkflowDetailsDraft,
  WORKFLOW_KEYS
} from '../../services/workflowVersionsAPI';
import toastCenter from '../../utils/toastCenter';
import { AutosaveStatus, useAutosave } from './DraftSaver';
import { builderErrorText } from './builderErrors';

interface IProps {
  workflowKey: string;
  /** The name the app shows today, e.g. "ANC". */
  appName?: string;
  /** The user's Workflow Builder keys: English needs workflow.edit, the second language workflow.edit or workflow.translate. */
  permissions: string[];
  /** Changes after anything was saved into the draft, so the section reads the draft again. */
  refreshKey: number;
  /** Called after the name was saved into the draft. */
  onSaved: () => void;
}

const EN = 'en';
const EMPTY: IDisplayName = { [EN]: '' };

const NAME_MISSING = 'Add a display name.';

/** Characters as people count them (a letter with its sign is still counted the way the server counts). */
const length = (text = '') => Array.from(text.trim()).length;

/** The display name's languages: English, then the server's second language when it has one. */
const languagesOf = (draft?: IWorkflowDraft): string[] => (draft?.languageCode ? [EN, draft.languageCode] : [EN]);

/** The name in these languages, "" for a language without one. */
const inLanguages = (name: IDisplayName | undefined, languages: string[]): IDisplayName =>
  Object.fromEntries(languages.map((lang) => [lang, (name || EMPTY)[lang] || '']));

const errorText = (e: unknown) => builderErrorText(e, 'Something went wrong');

/**
 * UHIS-3821 (B3): the tile name health workers see for this workflow, in English and the server's second language
 * (its code and name come from the culture table, through the draft). It is saved into the workflow's draft and reaches
 * the phones only when the draft is published. The English name may not be empty (Selva on UHIS-3821); an empty
 * second-language name shows the English one.
 * UHIS-4043: a DetailCard with the shared TextInput fields.
 */
const DisplayNameSection = ({ workflowKey, appName, permissions, refreshKey, onSaved }: IProps): React.ReactElement => {
  const [draft, setDraft] = useState<IWorkflowDraft | undefined>();
  const [name, setName] = useState<IDisplayName>(EMPTY);
  // setBusy was used only by the per-section save button, commented out below (PRD V1 UC-06: autosave + header Save draft)
  const [busy] = useState(false);
  // a change not yet saved is kept when the draft is read again (another section saved, or this one autosaved)
  const dirty = useRef(false);

  useEffect(() => {
    let cancelled = false;
    getWorkflowDraft(workflowKey)
      .then(({ data }) => {
        if (!cancelled) {
          setDraft(data.entity);
          if (!dirty.current) {
            setName(inLanguages(data.entity.displayName, languagesOf(data.entity)));
          }
        }
      })
      .catch((e) => toastCenter.error('Display name not loaded', errorText(e)));
    return () => {
      cancelled = true;
    };
  }, [workflowKey, refreshKey]);

  const languages = languagesOf(draft);
  const savedName = inLanguages(draft?.displayName, languages);
  const differs = (a: IDisplayName, b: IDisplayName) =>
    languages.some((lang) => (a[lang] || '').trim() !== (b[lang] || '').trim());
  const trimmed = () => Object.fromEntries(languages.map((lang) => [lang, (name[lang] || '').trim()]));
  const unsaved = !!draft && differs(name, savedName);
  dirty.current = unsaved;
  const tooLongNow = (text: string) => length(text) > MAX_DISPLAY_NAME;
  // the server refuses an empty English name and one over 40 characters, so they are not autosaved
  const blockedBy = () => {
    if (!(name[EN] || '').trim()) {
      return NAME_MISSING;
    }
    return languages.some((lang) => tooLongNow(name[lang])) ? `Use ${MAX_DISPLAY_NAME} characters or fewer.` : '';
  };
  // PRD V1 UC-06: every change autosaves to the draft (not while the name is empty or too long)
  const autosave = useAutosave(
    `display-name:${workflowKey}`,
    unsaved,
    async () => {
      const { data } = await saveWorkflowDetailsDraft(workflowKey, { displayName: trimmed() }, draft?.liveVersion ?? 0);
      setDraft(data.entity);
      onSaved();
    },
    !!draft?.displayNameEditable,
    blockedBy(),
    trimmed()
  );

  if (!draft) {
    return <section data-testid='display-name' />;
  }
  if (!draft.displayNameEditable) {
    return (
      <DetailCard header='Display name'>
        <section data-testid='display-name' className='px-1dot25 py-1'>
          <p className='fs-0dot875 charcoal-grey-text mb-0'>Not shown as a tile, so it has no display name.</p>
        </section>
      </DetailCard>
    );
  }

  const saved = savedName;
  const second = draft.languageCode || undefined;
  const canEnglish = permissions.includes(WORKFLOW_KEYS.EDIT);
  const canSecond = canEnglish || permissions.includes(WORKFLOW_KEYS.TRANSLATE);
  const tooLong = (text: string) => length(text) > MAX_DISPLAY_NAME;
  const changed = differs(name, saved);

  // PRD V1 UC-06: autosave and the header's Save draft replace the per-section save button
  // const save = async () => {
  //   setBusy(true);
  //   try {
  //     const { data } = await saveWorkflowDetailsDraft(
  //       workflowKey,
  //       { displayName: trimmed() },
  //       draft.liveVersion
  //     );
  //     setDraft(data.entity);
  //     setName(data.entity.displayName || EMPTY);
  //     toastCenter.success('Saved to draft', 'Publish the workflow to show the new name to health workers.');
  //     onSaved();
  //   } catch (e) {
  //     toastCenter.error('Display name not saved', errorText(e));
  //   } finally {
  //     setBusy(false);
  //   }
  // };

  // Without a second-language name the phone shows the English one
  const english = (name[EN] || '').trim();
  const placeholder = (lang: string) => (lang !== EN && english ? `${english} (the English name)` : '');
  // the English name is required (Selva on UHIS-3821)
  const missing = (lang: string) => lang === EN && !english;
  const fieldError = (lang: string) => {
    if (missing(lang)) {
      return NAME_MISSING;
    }
    return tooLong(name[lang]) ? `Use ${MAX_DISPLAY_NAME} characters or fewer.` : '';
  };

  const input = (lang: string, label: string, enabled: boolean) => (
    <div className='col-sm-6'>
      <TextInput
        name={`display-name-${lang}`}
        data-testid={`display-name-${lang}`}
        label={label}
        // the English name is required (Selva on UHIS-3821)
        required={lang === EN}
        value={name[lang] || ''}
        placeholder={placeholder(lang)}
        disabled={!enabled || busy}
        error={fieldError(lang)}
        helpertext={
          fieldError(lang) ? null : (
            <span className='fs-0dot75 charcoal-grey-text ms-auto' data-testid={`display-name-${lang}-count`}>
              {length(name[lang])}/{MAX_DISPLAY_NAME}
            </span>
          )
        }
        onChange={(e) => setName({ ...name, [lang]: e.target.value })}
      />
    </div>
  );

  return (
    <DetailCard header='Display name'>
      <section data-testid='display-name' className='px-1dot25 py-1'>
        <p className='fs-0dot875 charcoal-grey-text mb-0dot5'>
          What health workers see in the app{appName ? <>, e.g. &ldquo;{appName}&rdquo;</> : ''}. Saving changes creates
          a new draft version; phones get it only after you publish.
        </p>
        <div className='row g-0dot625'>
          {input(EN, 'English', canEnglish)}
          {second && input(second, draft.languageName || second, canSecond)}
        </div>
        {canSecond && (
          <div className='d-flex align-items-center gap-0dot5 mt-0dot5'>
            <button
              type='button'
              className='btn secondary-btn'
              disabled={busy || !changed}
              onClick={() => setName(saved)}
            >
              Undo
            </button>
            {/* PRD V1 UC-06: autosave + the header's Save draft replace this button
          <button
            type='button'
            className='btn btn-primary btn-sm'
            data-testid='display-name-save'
            disabled={busy || !changed || invalid}
            onClick={save}
          >
            Save display name to draft
          </button>
          */}
            <AutosaveStatus {...autosave} />
          </div>
        )}
      </section>
    </DetailCard>
  );
};

export default DisplayNameSection;
