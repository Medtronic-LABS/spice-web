import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useHistory, useParams } from 'react-router-dom';

import { formMetaSelector, loadingSelector } from '../../store/workflow/selectors';
import APPCONSTANTS from '../../constants/appConstants';
import { PROTECTED_ROUTES } from '../../constants/route';
import IconButton from '../../components/button/IconButton';
import TextInput from '../../components/formFields/TextInput';
import { Field, Form } from 'react-final-form';
import { composeValidators, convertToCaptilize, required, validateName } from '../../utils/validation';
import { FormApi } from 'final-form';
import Loader from '../../components/loader/Loader';
import styles from './styles/FormBuilder.module.scss';
import AccordianView from './components/accordian/AccordianView';
import { clearFormJSON, clearFormMeta, fetchFormMetaRequest } from '../../store/workflow/actions';
import { FormType } from '../../store/workflow/types';
import toastCenter, { getErrorToastArgs } from '../../utils/toastCenter';
import ReorderView from './components/reorder/ReorderView';
import { getConfigByViewType } from './utils/FieldUtils';
import { cloneDeep } from 'lodash';
import useFormCustomization from './hooks/useFormCustomization';

interface IMatchParams {
  regionId: string;
  tenantId: string;
  form: string;
}

const AccountWorkflowFormCustomization = () => {
  let addFamilyForm: FormApi<any>;
  const dispatch = useDispatch();
  const history = useHistory();
  const { tenantId, regionId, form: formType } = useParams<IMatchParams>();
  const formGetMeta = useSelector(formMetaSelector) || [];
  const loading = useSelector(loadingSelector);

  const {
    formRef,
    formData,
    setFormData,

    // accordion props
    // groupViewsByFamily,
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
    // dispatch(
    //   fetchCustomizationFormRequest({
    //     tenantId,
    //     countryId: regionId,
    //     formType: form as FormType,
    //     successCb: ({ form_input: { formLayout: formJSON } }) => {
    //       setFormData(formJSON ? groupViewsByFamily(formJSON) : {});
    //     }
    //   })
    // );
    setFormData({});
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

  const handleFormSubmit = ({ familyName }: { familyName: string }) => {
    if (familyName && familyName !== '') {
      const finalFormState = { ...formRef.current?.getState() };
      const formValues = cloneDeep(finalFormState.values);
      const isFamilyExist = Object.keys(formValues).filter((id: any) => {
        return id === familyName.toLowerCase().replace(/ /g, '_');
      });
      if (!isFamilyExist.length) {
        const familyOrderNum = Object.keys(formData).filter((x: any) => x !== APPCONSTANTS.NO_FAMILY).length;
        const id = familyName.toLowerCase().replace(/ /g, '_');
        const nxtView: any = getConfigByViewType('CardView').getEmptyData();
        nxtView.viewType = 'CardView';
        nxtView.id = id;
        nxtView.title = familyName;
        nxtView.familyOrder = familyOrderNum;
        nxtView.isCustomWorkflow = true;
        formValues[id] = {};
        formValues[id][id] = nxtView;
        setCollapsedGroup(resetCollapsedCalculation(Object.keys(formValues)));
        setFormData(formValues);
      }
      addFamilyForm.change('familyName', undefined);
      addFamilyForm.resetFieldState('familyName');
    }
  };
  return (
    <>
      <div style={{ width: '100%' }} className='my-1'>
        <Form
          onSubmit={handleFormSubmit}
          render={({ handleSubmit, form, pristine, values }) => {
            addFamilyForm = form;
            return (
              <form onSubmit={handleSubmit}>
                <div className='d-flex justify-content-between'>
                  <div className='d-flex justify-content-space-between'>
                    <Field
                      name={`familyName`}
                      type='text'
                      validate={composeValidators(validateName, required)}
                      format={convertToCaptilize}
                      parse={convertToCaptilize}
                      render={({ input, meta }) => (
                        <TextInput
                          {...input}
                          required={true}
                          isShowLabel={false}
                          placeholder='Please Enter Family Name'
                          errorLabel='family name'
                          maxLength={APPCONSTANTS.FAMILY_NAME_LENGTH}
                          error={!!input.value ? meta.dirty && meta.error : meta.initial && meta.error}
                        />
                      )}
                    />
                    <span className='px-0dot5' />
                    <div className={styles.accWorkflowBtns}>
                      <IconButton
                        disabled={pristine || values.familyName === ''}
                        type='submit'
                        label='Add family'
                        handleClick={() => null}
                      />
                    </div>
                  </div>
                  <div className={styles.accWorkflowBtns}>
                    <IconButton
                      disabled={Object.keys(formData).length < 2}
                      label='Edit family order'
                      isEdit={true}
                      handleClick={() => setFamilyOrderModelOpen(true)}
                    />
                  </div>
                </div>
              </form>
            );
          }}
        />
      </div>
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
