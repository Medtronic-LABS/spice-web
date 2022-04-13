import { FormApi } from 'final-form';
import React, { useEffect, useMemo, useRef } from 'react';
import { Field } from 'react-final-form';
import { FieldArray } from 'react-final-form-arrays';
import { useDispatch, useSelector } from 'react-redux';

import TextInput from '../../components/formFields/TextInput';
import { composeValidators, convertToCaptilize, required, normalizePhone } from '../../utils/validation';
import BinIcon from '../../assets/images/bin.svg';
import { fetchTimezoneListRequest, fetchCountryListRequest } from '../../store/user/actions';
import { timezoneListSelector } from '../../store/user/selectors';
import APPCONSTANTS from '../../constants/appConstants';
import PlusIcon from '../../assets/images/plus_blue.svg';
import { IAdminsFormValues } from '../../typings/global';

export interface IUserFormValues {
  email: string;
  first_name: string;
  last_name: string;
  country_code: string;
  phone_number: string;
  timezone: { _id: string; description: string };
  gender: string;
  country: { country_code: string };
}

interface IUserFormProps {
  form: FormApi<any>;
  initialEditValue?: any;
  disableOptions?: boolean;
  isEdit?: boolean;
  isSiteUser?: boolean;
  isDropdownDisable?: boolean;
  parentOrgId?: string;
  tenantId?: string;
  entityName?: string;
  enableAutoPopulate?: boolean;
}

/**
 * Form for region admin creation
 * @param param0
 * @returns {React.ReactElement}
 */
const LabTestResultForm = ({
  form,
  initialEditValue,
  disableOptions = false,
  isEdit,
  isSiteUser = false,
  isDropdownDisable = false,
  parentOrgId,
  tenantId,
  entityName,
  enableAutoPopulate
}: IUserFormProps): React.ReactElement => {
  const idRefs = useRef([new Date().getTime()]);
  const formName = 'lab_results';
  const dispatch = useDispatch();
  const initialValue = useMemo<Array<Partial<IAdminsFormValues>>>(
    // memoizing the initial value to prevent infinite render cycles
    () => [{}],
    []
  );

  const isFormInvalid = form?.getState()?.errors?.[formName]?.length;

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const initialEditData = useMemo<Array<Partial<any>>>(() => [initialEditValue], []);

  const timezoneList = useSelector(timezoneListSelector);
  useEffect(() => {
    if (!timezoneList.length) {
      dispatch(fetchTimezoneListRequest());
    }
    dispatch(fetchCountryListRequest());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <div style={{ display: 'flex', flexDirection: 'row', minWidth: '100%' }} className='mb-1'>
        <div className={`col-4`}>Result Name</div>
        <div className={`col-2`} style={{ paddingLeft: 'calc(var(--bs-gutter-x) * .5)' }}>
          Order
        </div>
      </div>
      <FieldArray name={formName} initialValue={isEdit ? initialEditData : initialValue}>
        {({ fields }) =>
          fields.map((name, index) => {
            const isLastChild = (fields?.length || 0) === index + 1;
            return (
              <span key={`form_${idRefs.current[index]}`}>
                <div className='row'>
                  <Field name={`${name}._id`} render={() => null} />{' '}
                  {/** A hidden field to store user' id if user is auto populated */}
                  <div className={`col-4`}>
                    <Field
                      name={`${name}.name`}
                      type='text'
                      validate={composeValidators(required)}
                      format={convertToCaptilize}
                      parse={convertToCaptilize}
                      render={({ input, meta }) => (
                        <>
                          <TextInput
                            {...input}
                            isShowLabel={false}
                            errorLabel='result name'
                            maxLength={APPCONSTANTS.FIRST_NAME_LENGTH}
                            error={(meta.touched && meta.error) || undefined}
                          />
                        </>
                      )}
                    />
                  </div>
                  <div className={`col-2`}>
                    <Field
                      name={`${name}.display_order`}
                      type='text'
                      parse={normalizePhone}
                      render={({ input, meta }) => (
                        <TextInput
                          {...input}
                          isShowLabel={false}
                          required={false}
                          label='Order'
                          errorLabel='order'
                          error={(meta.touched && meta.error) || undefined}
                        />
                      )}
                    />
                  </div>
                  <div className={`col-1 d-flex justify-content-center`}>
                    {!disableOptions && (
                      <div className={`d-flex flex-row justify-content-center`}>
                        {isLastChild && (
                          <div
                            className={`theme-text lh-1dot25 pointer ${isFormInvalid ? 'not-allowed' : ''}`}
                            onClick={
                              isFormInvalid
                                ? undefined
                                : () => {
                                    idRefs.current.push(new Date().getTime());
                                    fields.push({ ...initialValue[0] });
                                  }
                            }
                          >
                            <img className='me-dot5' src={PlusIcon} alt='' />
                          </div>
                        )}
                        {Number(fields?.length) > 1 && (
                          <div
                            className='danger-text lh-1dot25 pointer'
                            onClick={() => {
                              idRefs.current = idRefs.current.filter((id) => idRefs.current[index] !== id);
                              fields.remove(index);
                            }}
                          >
                            <img className='me-dot5' src={BinIcon} alt='' />
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </span>
            );
          })
        }
      </FieldArray>
    </>
  );
};

export default LabTestResultForm;
