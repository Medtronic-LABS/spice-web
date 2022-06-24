import { useState } from 'react';
import { useSelector } from 'react-redux';
import { useHistory, useParams } from 'react-router-dom';

import AccordianView from './AccordianView';
import { IViewType } from './views/view';
import { formMetaSelector, loadingSelector } from '../../store/workflow/selectors';
import APPCONSTANTS from '../../constants/appConstants';
import { PROTECTED_ROUTES } from '../../constants/route';
import IconButton from '../../components/button/IconButton';
import TextInput from '../../components/formFields/TextInput';
import { Field, Form } from 'react-final-form';
import { composeValidators, convertToCaptilize, required, validateName } from '../../utils/validation';
import { FormApi } from 'final-form';
import { views } from './dynamicJSONformatter';
import Loader from '../../components/loader/Loader';
import styles from './FormBuilder.module.scss';

interface IMatchParams {
  regionId: string;
  tenantId: string;
  form: string;
}

const AccountWorkflowFormCustomization = () => {
  let formInstance: FormApi<any>;
  const history = useHistory();
  const { tenantId, regionId } = useParams<IMatchParams>();
  const formGetMeta = useSelector(formMetaSelector) || [];
  const loading = useSelector(loadingSelector);

  const [formData, setFormData] = useState([] as IViewType[]);
  const [groupOrder, setGroupOrder] = useState<{ [key: string]: number }>();
  const [clickedFamilyOrder, setClickedFamilyOrder] = useState<boolean>(false);

  const onCancel = () => {
    history.push(
      PROTECTED_ROUTES.accountWorkflowCustomization.replace(':tenantId', tenantId).replace(':regionId', regionId)
    );
  };

  const onSubmit = (data: any) => {
    // To be implemented
  };
  const handleFormSubmit = ({ familyName }: { familyName: string }) => {
    if (familyName && familyName !== '') {
      const familyOrderNum = formData.filter((x) => x.viewType === 'CardView').length;
      const newObj: any = new views['CardView' as keyof typeof views]({
        viewType: 'CardView',
        id: familyName.toLowerCase().replace(/ /g, '_'),
        title: familyName,
        familyOrder: familyOrderNum
      } as any);

      setGroupOrder((prev) => ({ ...prev, [newObj.id]: newObj.familyOrder }));
      setFormData((prev) => [...prev, newObj]);
      formInstance.change('familyName', undefined);
      formInstance.resetFieldState('familyName');
    }
  };
  return (
    <>
      <div style={{ width: '100%' }} className='my-1'>
        <Form
          onSubmit={handleFormSubmit}
          render={({ handleSubmit, form, pristine, values }) => {
            formInstance = form;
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
                      disabled={Object.keys(groupOrder || {}).length < 2}
                      label='Edit family order'
                      isEdit={true}
                      handleClick={() => setClickedFamilyOrder(true)}
                    />
                  </div>
                </div>
              </form>
            );
          }}
        />
      </div>
      {formData.length && groupOrder && !loading ? (
        <AccordianView
          clickedFamilyOrder={clickedFamilyOrder}
          setClickedFamilyOrder={setClickedFamilyOrder}
          setGroupOrder={setGroupOrder}
          initialState={formData}
          groupOrder={groupOrder as { [key: string]: number }}
          allowedFields={formGetMeta}
          onSubmit={onSubmit}
          onCancel={onCancel}
        />
      ) : (
        formData.length === 0 && (
          <div className='d-flex justify-content-flex-end'>
            <button type='button' className='btn secondary-btn ms-auto' onClick={onCancel}>
              Cancel
            </button>
          </div>
        )
      )}
      {loading && <Loader />}
    </>
  );
};

export default AccountWorkflowFormCustomization;
