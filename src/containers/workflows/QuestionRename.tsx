import { useEffect, useState } from 'react';
import TextInput from '../../components/formFields/TextInput';
import Loader from '../../components/loader/Loader';
import ModalForm from '../../components/modal/ModalForm';
import APPCONSTANTS from '../../constants/appConstants';
import { loadForm, saveForm, WORKFLOW_KEYS } from '../../services/workflowVersionsAPI';
import toastCenter, { getErrorToastArgs } from '../../utils/toastCenter';
import { AutosaveStatus, useAutosave } from './DraftSaver';
import { questionFacts } from './questionFacts';
import { toastBuilderError } from './builderErrors';

/**
 * Workflow Builder V1 (PRD UC-04, edit policy v1): with the builder on, a question's display name is the only thing
 * that changes, in English and the server's second language (culture table). Type, options, rules, mandatory, visibility and order stay as they are, so
 * they are shown read-only here. The change goes into the workflow's draft; phones get it only on Publish.
 * UHIS-4043: it opens in the shared ModalForm with TextInput fields, like the other edit screens.
 */
export const MAX_QUESTION_NAME = 300;
/** Information and warning texts may be longer (PRD V1 VR-4); same types and limit as the server. */
export const MAX_DISPLAY_TEXT = 1000;
const DISPLAY_TEXT_TYPES = new Set(['TextLabel', 'InformationLabel', 'Instruction', 'ExpandableInstruction']);

/** Why the English name cannot be saved as it is, or '' when it can. */
const nameError = (name: string, maxLength: number): string => {
  if (!name.trim()) {
    return 'Add a display name.';
  }
  return name.length > maxLength ? `Use ${maxLength} characters or fewer.` : '';
};

interface IProps {
  workflowKey: string;
  formType: string;
  fieldId: string;
  permissions?: string[];
  onDone: () => void;
  /** Called after the name was autosaved into the draft, so the page reads the draft again. */
  onSaved?: () => void;
  /** The second language from the server's culture table (the draft's languageCode / languageName). */
  languageCode?: string;
  languageName?: string;
}

type FormJson = { formLayout?: Array<Record<string, any>>; [key: string]: any };

const QuestionRename = ({
  workflowKey,
  formType,
  fieldId,
  permissions = [],
  onDone,
  onSaved,
  languageCode,
  languageName = 'Translation'
}: IProps): React.ReactElement => {
  const [form, setForm] = useState<FormJson | undefined>();
  const [en, setEn] = useState('');
  const [translated, setTranslated] = useState('');
  const [busy, setBusy] = useState(false);
  const canEditEnglish = permissions.includes(WORKFLOW_KEYS.EDIT);
  const canTranslate = canEditEnglish || permissions.includes(WORKFLOW_KEYS.TRANSLATE);

  useEffect(() => {
    loadForm(workflowKey, formType)
      .then(({ data }) => {
        const json: FormJson = JSON.parse(data.entity.formInput);
        const field = (json.formLayout || []).find((e) => e.id === fieldId);
        setForm(json);
        setEn(field?.title || '');
        setTranslated(field?.titleCulture || '');
      })
      .catch((e) =>
        toastCenter.error(...getErrorToastArgs(e as Error, APPCONSTANTS.OOPS, APPCONSTANTS.CLINICAL_FORM_FETCH_ERROR))
      );
  }, [workflowKey, formType, fieldId]);

  const field = form?.formLayout?.find((e) => e.id === fieldId);
  const maxLength = DISPLAY_TEXT_TYPES.has(field?.viewType) ? MAX_DISPLAY_TEXT : MAX_QUESTION_NAME;

  /** The form with this question's new name (a blank translation removes it). */
  const renamed = (): FormJson => ({
    ...form,
    formLayout: (form?.formLayout || []).map((e) => {
      if (e.id !== fieldId) {
        return e;
      }
      const next: Record<string, any> = { ...e, title: en };
      if (translated) {
        next.titleCulture = translated;
      } else {
        delete next.titleCulture;
      }
      return next;
    })
  });
  const unsaved = !!field && (en !== (field.title || '') || translated !== (field.titleCulture || ''));
  // PRD V1 UC-06: every change autosaves to the draft. UHIS-3852: a name that is empty or too long is saved too, with its
  // warning; only Publish is blocked by it
  const autosave = useAutosave(
    `question:${workflowKey}:${formType}:${fieldId}`,
    unsaved,
    async () => {
      const next = renamed();
      await saveForm(workflowKey, formType, JSON.stringify(next));
      setForm(next);
      onSaved?.();
    },
    canEditEnglish || canTranslate,
    '',
    [en, translated]
  );

  if (!form) {
    return (
      <ModalForm
        show={true}
        title='Edit display name'
        cancelText='Cancel'
        submitText='Save to draft'
        submitDisabled={true}
        size='modal-lg'
        handleCancel={onDone}
        handleFormSubmit={onDone}
      >
        <div className='py-1dot5' data-testid='question-rename-loading'>
          <Loader isFullScreen={false} />
        </div>
      </ModalForm>
    );
  }
  if (!field) {
    return (
      <ModalForm
        show={true}
        title='Edit display name'
        submitText='Back'
        handleCancel={onDone}
        handleFormSubmit={onDone}
      >
        <p className='mb-0' data-testid='question-rename'>
          This question is not in the form.
        </p>
      </ModalForm>
    );
  }

  const changed = en !== (field.title || '') || translated !== (field.titleCulture || '');
  const enError = nameError(en, maxLength);
  const translatedError = translated.length > maxLength ? `Use ${maxLength} characters or fewer.` : '';

  const save = async () => {
    setBusy(true);
    try {
      await saveForm(workflowKey, formType, JSON.stringify(renamed()));
      toastCenter.success(APPCONSTANTS.SUCCESS, 'Saved to the draft. Phones get it when the workflow is published.');
      onDone();
    } catch (e) {
      toastBuilderError(e, APPCONSTANTS.CLINICAL_FORM_SAVE_ERROR);
    } finally {
      setBusy(false);
    }
  };

  return (
    <ModalForm
      show={true}
      title='Edit display name'
      cancelText='Cancel'
      submitText='Save to draft'
      submitDisabled={busy || !changed}
      size='modal-lg'
      handleCancel={onDone}
      handleFormSubmit={save}
    >
      <div data-testid='question-rename'>
        <p className='fs-0dot875 charcoal-grey-text'>
          In this version only the display name of an existing question can change. Its type, options, rules and whether
          it is mandatory stay as they are.
        </p>
        <div className='row gy-1 mb-1dot25'>
          {questionFacts(form.formLayout || [], fieldId).map(({ label, values }) => (
            <div key={label} className='col-sm-6'>
              <div className='fs-0dot875 charcoal-grey-text'>{label}</div>
              <div className='primary-title' data-testid={`question-fact-${label}`}>
                {values.map((value) => (
                  <div key={value}>{value}</div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className='row'>
          <div className='col-sm-6'>
            <TextInput
              name='question-name-en'
              label='Display name (English)'
              value={en}
              disabled={!canEditEnglish}
              error={enError}
              onChange={(e) => setEn(e.target.value)}
            />
          </div>
          <div className='col-sm-6'>
            <TextInput
              name='question-name-translation'
              label={`Display name (${languageName})`}
              required={false}
              value={translated}
              lang={languageCode}
              disabled={!canTranslate}
              error={translatedError}
              placeholder='Not translated: the app shows the English name'
              onChange={(e) => setTranslated(e.target.value)}
            />
          </div>
        </div>
        <div className='text-end'>
          <AutosaveStatus {...autosave} />
        </div>
      </div>
    </ModalForm>
  );
};

export default QuestionRename;
