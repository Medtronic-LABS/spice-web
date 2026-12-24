import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';

import AccordianView from '../../components/formBuilder/components/accordian/AccordianView';
import ReorderView from '../../components/formBuilder/components/reorder/ReorderView';
import useFormCustomization from '../../components/formBuilder/hooks/useFormCustomization';
import IconButton from '../../components/button/IconButton';
import Loader from '../../components/loader/Loader';
import APPCONSTANTS from '../../constants/appConstants';
import { PROTECTED_ROUTES } from '../../constants/route';
import { loadForm, saveForm } from '../../services/workflowVersionsAPI';
import { roleSelector } from '../../store/user/selectors';
import toastCenter, { getErrorToastArgs } from '../../utils/toastCenter';
import { useHistoryCompat as useHistory } from '../../utils/routerCompat';
import { toastBuilderError } from '../workflows/builderErrors';

/**
 * Edits one clinical form in the form builder, in the existing-fields-only mode: no field is added, removed or
 * renamed, and the server refuses a save that changes which fields exist (UHIS-3402).
 * @return {React.ReactElement}
 */
interface IClinicalFormEditorProps {
  /** The form to edit; the `:form` route parameter when not given. */
  formType?: string;
  /** Called after a save or a cancel; goes back to the list when not given. */
  onDone?: () => void;
  /** The section that starts open; the first one when not given. */
  openFamily?: string;
  /** Shows only this question, as the edit panel (UHIS-3426). */
  openFieldId?: string;
  /** The workflow being built: a versioned one loads and saves its draft (UHIS-3819), not the live form. */
  workflowKey?: string;
}

const ClinicalFormEditor = ({
  formType: formTypeProp,
  onDone,
  openFamily,
  openFieldId,
  workflowKey
}: IClinicalFormEditorProps = {}): React.ReactElement => {
  const role = useSelector(roleSelector);
  const history = useHistory();
  const { form = '' } = useParams<{ form: string }>();
  const formType = formTypeProp ?? decodeURIComponent(form);
  const [ready, setReady] = useState(false);
  const accordianRef = useRef<any>([]);
  const newlyAddedIdsRef = useRef<any>([]);

  const {
    formRef,
    formData,
    setFormData,
    groupViewsByFamily,
    addedFields,
    targetIds,
    collapsedGroup,
    setCollapsedGroup,
    resetCollapsedCalculation,
    getSortedData,
    presentableJson,
    sethashFieldIdsWithFieldName,
    isFamilyOrderModelOpen,
    setFamilyOrderModelOpen,
    editGroupedFieldsOrder,
    setEditGroupedFieldsOrder
  } = useFormCustomization(true);

  useEffect(() => {
    loadForm(workflowKey, formType)
      .then(({ data }) => {
        const layout = JSON.parse(data.entity.formInput)?.formLayout || [];
        const grouped = groupViewsByFamily(layout);
        // the first section starts open, so the fields of a form are in view when it is opened
        setCollapsedGroup(
          Object.fromEntries(
            Object.keys(resetCollapsedCalculation(Object.keys(grouped))).map((key, index) => [
              key,
              openFamily ? key === openFamily : index === 0
            ])
          )
        );
        setFormData(grouped);
        setReady(true);
      })
      .catch((e) =>
        toastCenter.error(...getErrorToastArgs(e as Error, APPCONSTANTS.OOPS, APPCONSTANTS.CLINICAL_FORM_FETCH_ERROR))
      );
    return () => setFormData(undefined);
    // eslint-disable-next-line
  }, [formType]);

  const onCancel = () => (onDone ? onDone() : history.push(PROTECTED_ROUTES.workflows));

  const onSubmit = (data: any) => {
    const payload = JSON.stringify({ time: Date.now(), formLayout: [...presentableJson(data, getSortedData(data))] });
    saveForm(workflowKey, formType, payload)
      .then(() => {
        toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.CLINICAL_FORM_SAVE_SUCCESS);
        onCancel();
      })
      .catch((e) => toastBuilderError(e, APPCONSTANTS.CLINICAL_FORM_SAVE_ERROR));
  };

  if (role !== APPCONSTANTS.ROLES.SUPER_ADMIN && role !== APPCONSTANTS.ROLES.SUPER_USER) {
    return <></>;
  }

  return ready && Object.keys(formData || {}).length ? (
    <>
      <div className='d-flex justify-content-between align-items-center my-0dot25'>
        <h5 className='m-0'>{formType}</h5>
        <IconButton label='Edit family order' isEdit={true} handleClick={() => setFamilyOrderModelOpen(true)} />
      </div>
      <AccordianView
        formRef={formRef}
        formMeta={formData}
        setFormMeta={setFormData}
        addedFields={addedFields}
        allowedFields={[]}
        targetIds={targetIds}
        onSubmit={onSubmit}
        onCancel={onCancel}
        setEditGroupedFieldsOrder={setEditGroupedFieldsOrder}
        presentableJson={presentableJson}
        collapsedGroup={collapsedGroup}
        setCollapsedGroup={setCollapsedGroup}
        isShow={false}
        focusFieldId={openFieldId}
        sethashFieldIdsWithFieldName={sethashFieldIdsWithFieldName}
        addNewFieldDisabled={true}
        isFieldNameChangable={false}
        isCustomizationForm={true}
        newlyAddedIdsRef={newlyAddedIdsRef.current}
        accordianRef={accordianRef}
      />
      <ReorderView
        formRef={formRef}
        formMeta={formData}
        setFormMeta={setFormData}
        isFamilyOrderModelOpen={isFamilyOrderModelOpen}
        setFamilyOrderModelOpen={setFamilyOrderModelOpen}
        editGroupedFieldsOrder={editGroupedFieldsOrder}
        setEditGroupedFieldsOrder={setEditGroupedFieldsOrder}
      />
    </>
  ) : (
    <Loader />
  );
};

export default ClinicalFormEditor;
