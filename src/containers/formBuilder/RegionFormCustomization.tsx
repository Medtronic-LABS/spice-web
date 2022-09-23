import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useHistory, useParams } from 'react-router-dom';

import AccordianView from './components/accordian/AccordianView';
import {
  clearFormJSON,
  clearFormMeta,
  customizeFormRequest,
  fetchFormMetaRequest,
  fetchCustomizationFormRequest
} from '../../store/workflow/actions';
import { formJSONSelector, formMetaSelector, loadingSelector } from '../../store/workflow/selectors';
import { FormType } from '../../store/workflow/types';
import toastCenter, { getErrorToastArgs } from '../../utils/toastCenter';
import APPCONSTANTS from '../../constants/appConstants';
import Loader from '../../components/loader/Loader';
import { PROTECTED_ROUTES } from '../../constants/route';
import IconButton from '../../components/button/IconButton';
import ReorderView from './components/reorder/ReorderView';
import useFormCustomization from './hooks/useFormCustomization';

interface IMatchParams {
  regionId: string;
  tenantId: string;
  form: string;
}

const RegionFormCustomization = () => {
  const dispatch = useDispatch();

  const history = useHistory();
  const { tenantId, regionId, form } = useParams<IMatchParams>();
  const formGetMeta = useSelector(formMetaSelector) || [];
  const { _id: formId } = useSelector(formJSONSelector) || {};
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
  } = useFormCustomization(true);

  useEffect(() => {
    dispatch(
      fetchCustomizationFormRequest({
        tenantId,
        countryId: regionId,
        formType: form as FormType,
        category: 'Input_form',
        successCb: ({ form_input }) => {
          const formJSON = JSON.parse(form_input)?.formLayout;
          const formDataJSON = groupViewsByFamily(formJSON);
          setCollapsedGroup(resetCollapsedCalculation(Object.keys(formDataJSON)));
          setFormData(formDataJSON || {});
        }
      })
    );
    dispatch(
      fetchFormMetaRequest({
        formType: form as FormType,
        failureCb: (e) => {
          toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.ERROR, APPCONSTANTS.FETCH_FORM_META_ERROR));
        }
      })
    );
    return () => {
      dispatch(clearFormJSON());
      setFormData(undefined);
      dispatch(clearFormMeta(form as FormType));
    };
    // eslint-disable-next-line
  }, [dispatch, form, regionId, tenantId]);

  const onCancel = () => {
    history.push(PROTECTED_ROUTES.customizationByRegion.replace(':tenantId', tenantId).replace(':regionId', regionId));
  };

  const onSubmit = (data: any) => {
    const sortedData = Object.entries(data).sort(([val1, obj1]: [any, any], [val2, obj2]: [any, any]) =>
      obj1[val1]?.familyOrder >= 0 && obj2[val2]?.familyOrder >= 0 ? obj1[val1].familyOrder - obj2[val2].familyOrder : 1
    );
    const newfields = sortedData.map(([val1, obj1]: [any, any]) => val1);
    const formatData = [...presentableJson(data, newfields)];
    const newData = JSON.stringify({
      time: Date.now(),
      formLayout: formatData
    }).toString();
    dispatch(
      customizeFormRequest({
        formType: form as FormType,
        formId,
        category: 'Input_form',
        tenantId,
        countryId: regionId ? regionId : '',
        payload: newData,
        successCb: () => {
          toastCenter.success(
            APPCONSTANTS.SUCCESS,
            APPCONSTANTS.FORM_CUSTOMIZATION_SUCCESS.replace('Dynamic', form.charAt(0).toUpperCase() + form.slice(1))
          );
          onCancel();
        },
        failureCb: (e) => {
          toastCenter.error(
            ...getErrorToastArgs(e, APPCONSTANTS.ERROR, APPCONSTANTS.FORM_CUSTOMIZATION_ERROR.replace('dynamic', form))
          );
        }
      })
    );
  };

  return (
    <>
      {Object.keys(formData).length && !loading ? (
        <>
          <div className='d-flex justify-content-end my-1'>
            <IconButton label='Edit family order' isEdit={true} handleClick={() => setFamilyOrderModelOpen(true)} />
          </div>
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
      ) : (
        <Loader />
      )}
    </>
  );
};

export default RegionFormCustomization;
