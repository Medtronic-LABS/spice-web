import { FormApi } from 'final-form';
import { useMemo, useCallback } from 'react';
import { FieldArray } from 'react-final-form-arrays';

import { ITimezone } from '../../store/user/types';
import BinIcon from '../../assets/images/bin.svg';
import ResetIcon from '../../assets/images/reset.svg';
import { ISelectOption } from '../../components/formFields/SelectInput';
import PlusIcon from '../../assets/images/plus_blue.svg';

import { ICreateSiteFormValues } from './CreateSite';
import SiteUserForm from './SiteUserForm';

export interface IAddUserFormValues {
  email: string;
  first_name: string;
  last_name: string;
  gender: string;
  phone_number: string;
  timezone: ITimezone;
  address: string;
  role_name: ISelectOption;
}

interface IAddUserFormProps {
  form: FormApi<ICreateSiteFormValues>;
  initialEditValue?: any;
  isAdd?: boolean;
}

const CreateSiteUser = ({ form, initialEditValue, isAdd }: IAddUserFormProps): React.ReactElement => {
  const formName = 'users';
  const initialValue = useMemo<Array<Partial<IAddUserFormValues>>>(
    // memoizing the initial value to prevent infinite render cycles
    () => [
      {
        email: '',
        first_name: '',
        last_name: '',
        phone_number: '',
        gender: '',
        address: ''
      }
    ],
    []
  );

  /**
   * initial value for Site edit
   */
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const initialEditData = useMemo<Array<Partial<IAddUserFormValues>>>(() => [{ ...initialEditValue }], []);

  const resetAdminForm = useCallback(
    (fields, index: number) => {
      form.mutators?.resetFields?.(`${formName}[${index}]`);
      fields.update(index, { ...initialValue[0] });
    },
    [initialValue, form.mutators]
  );

  return (
    <>
      <FieldArray name={formName} initialValue={initialEditValue ? initialEditData : initialValue}>
        {({ fields }) =>
          fields.map((name, index) => {
            const isLastChild = (fields?.length || 0) === index + 1;
            const isFirstChild = !index;
            return (
              <span key={`form_${name}`}>
                <div className={`row gx-1dot25 ${isLastChild ? '' : 'borderBottom'}`}>
                  <SiteUserForm isFirstChild={isFirstChild} name={name} />
                  <div className={`col-12 d-flex justify-content-between mt-dot5 ${isLastChild ? '' : 'mb-2'}`}>
                    {isLastChild && (
                      <div
                        className='theme-text lh-1dot25 pointer d-flex align-items-center'
                        onClick={() => fields.push({ ...initialValue[0] })}
                      >
                        <img className='me-dot5' src={PlusIcon} alt='' />
                        Add Another Admin
                      </div>
                    )}
                    {Number(fields?.length) > 1 && (
                      <div className='danger-text lh-1dot25 pointer' onClick={() => fields.remove(index)}>
                        <img className='me-dot5' src={BinIcon} alt='' />
                        Remove Admin
                      </div>
                    )}
                    <div className='theme-text lh-1dot25 pointer' onClick={() => resetAdminForm(fields, index)}>
                      <img className='me-dot5' src={ResetIcon} alt='' />
                      Reset Fields
                    </div>
                  </div>
                </div>
                {isLastChild ? null : <div className='divider' />}
              </span>
            );
          })
        }
      </FieldArray>
    </>
  );
};

export default CreateSiteUser;
