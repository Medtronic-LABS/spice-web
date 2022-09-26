import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useHistory, useParams } from 'react-router-dom';

import { formMetaSelector, loadingSelector } from '../../store/workflow/selectors';
import APPCONSTANTS from '../../constants/appConstants';
import { PROTECTED_ROUTES } from '../../constants/route';
import Loader from '../../components/loader/Loader';
import AccordianView from './components/accordian/AccordianView';
import {
  clearFormJSON,
  clearFormMeta,
  fetchCustomizationFormRequest,
  fetchFormMetaRequest
} from '../../store/workflow/actions';
import { FormType } from '../../store/workflow/types';
import toastCenter, { getErrorToastArgs } from '../../utils/toastCenter';
import ReorderView from './components/reorder/ReorderView';
import { getConfigByViewType } from './utils/FieldUtils';
import useFormCustomization from './hooks/useFormCustomization';

interface IMatchParams {
  regionId: string;
  tenantId: string;
  form: string;
  clinicalWorkflowId: string;
  workflowId: string;
}

const AccountWorkflowFormCustomization = () => {
  const dispatch = useDispatch();
  const history = useHistory();
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { tenantId, regionId, form: formType, clinicalWorkflowId, workflowId } = useParams<IMatchParams>();
  const formGetMeta = useSelector(formMetaSelector) || [];
  const loading = useSelector(loadingSelector);

  const {
    formRef,
    formData,
    setFormData,

    // accordion props
    groupViewsByFamily,
    addedFields,
    targetIds,
    collapsedGroup,
    setCollapsedGroup,
    resetCollapsedCalculation,
    presentableJson,

    // reorder props
    isFamilyOrderModelOpen,
    setFamilyOrderModelOpen,
    editGroupedFieldsOrder,
    setEditGroupedFieldsOrder
  } = useFormCustomization();

  useEffect(() => {
    dispatch(
      fetchCustomizationFormRequest({
        tenantId,
        countryId: regionId,
        formType: 'Module',
        category: 'Input_form',
        clinicalWorkflowId,
        successCb: ({ form_input: { formLayout: formJSON } }) => {
          if (formJSON) {
            setFormData(groupViewsByFamily(formJSON));
          } else {
            handleAddDefaultFamily(formType);
          }
        }
      })
    );
    handleAddDefaultFamily(formType);
    dispatch(
      fetchFormMetaRequest({
        formType: formType as FormType,
        failureCb: (e) => {
          toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.ERROR, APPCONSTANTS.FETCH_FORM_META_ERROR));
        }
      })
    );
    return () => {
      dispatch(clearFormJSON());
      setFormData(undefined);
      dispatch(clearFormMeta(formType as FormType));
    };
    // eslint-disable-next-line
  }, [dispatch, formType, regionId, tenantId]);

  const onCancel = () => {
    history.push(
      PROTECTED_ROUTES.accountWorkflowCustomization.replace(':tenantId', tenantId).replace(':regionId', regionId)
    );
  };

  const onSubmit = (data: any) => {
    // TODO: to be added later
    // const formatData = presentableJson(data);
    // const newData = JSON.stringify({
    //   time: Date.now(),
    //   formLayout: formatData
    // }).toString();
  };

  const handleAddDefaultFamily = (familyName: string) => {
    const formValues: any = {};
    const id = familyName.toLowerCase().replace(/ /g, '_');
    const nxtView: any = getConfigByViewType('CardView').getEmptyData();
    nxtView.viewType = 'CardView';
    nxtView.id = id;
    nxtView.title = familyName;
    nxtView.familyOrder = 0;
    nxtView.isCustomWorkflow = true;
    formValues[id] = {};
    formValues[id][id] = nxtView;
    setCollapsedGroup(resetCollapsedCalculation(Object.keys(formValues)));
    setFormData(formValues);
  };
  return (
    <>
      {formData && !loading ? (
        <>
          <AccordianView
            formRef={formRef}
            formMeta={formData}
            setFormMeta={setFormData}
            addedFields={addedFields}
            allowedFields={formGetMeta}
            targetIds={targetIds}
            onSubmit={onSubmit}
            onCancel={onCancel}
            setEditGroupedFieldsOrder={setEditGroupedFieldsOrder}
            presentableJson={presentableJson}
            collapsedGroup={collapsedGroup}
            setCollapsedGroup={setCollapsedGroup}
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
      ) : null}
      {loading && <Loader />}
    </>
  );
};

export default AccountWorkflowFormCustomization;
