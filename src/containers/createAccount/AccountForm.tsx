import { FormApi } from 'final-form';
import React, { useEffect } from 'react';
import { Field } from 'react-final-form';
import { useDispatch, useSelector } from 'react-redux';
import Checkbox from '../../components/formFields/Checkbox';

import TextInput from '../../components/formFields/TextInput';
import { fetchClinicalWorkflow } from '../../store/account/actions';
import { getClinicalWorkflowSelector } from '../../store/account/selectors';
import { IClinicalWorkflow } from '../../store/account/types';
import {
  convertToNumber,
  required,
  convertToCaptilize,
  composeValidators,
  validateEntityName
} from '../../utils/validation';

/**
 * Renders the fields for account form
 * @returns {React.ReactElement}
 */
const AccountForm = ({ form }: { form: FormApi<any> }): React.ReactElement => {
  const dispatch = useDispatch();
  const clinicalWorkflows = useSelector(getClinicalWorkflowSelector);

  useEffect(() => {
    if (!clinicalWorkflows.length) {
      dispatch(fetchClinicalWorkflow());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (clinicalWorkflows.length) {
      form.initialize((data) => {
        const accountWorkflow = data?.account?.clinicalworkflow || [];
        const clinicalWorkflow = accountWorkflow.length ? accountWorkflow : clinicalWorkflows;
        const newClinicalWorkflow = clinicalWorkflow
          .map((workflow: IClinicalWorkflow) => {
            if (accountWorkflow.length) {
              return workflow._id;
            } else {
              if (workflow?.is_default) {
                return workflow._id;
              }
            }
            return null;
          })
          .filter(Boolean);
        return { ...data, account: { ...data?.account, clinicalworkflow: newClinicalWorkflow } };
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clinicalWorkflows]);
  return (
    <div className='row gx-1dot25'>
      <div className='col-sm-6 col-12'>
        <Field
          name='account.name'
          type='text'
          validate={composeValidators(required, validateEntityName)}
          format={convertToCaptilize}
          render={({ input, meta }) => (
            <TextInput
              {...input}
              label='Account Name'
              errorLabel='account name'
              error={(meta.touched && meta.error) || undefined}
            />
          )}
        />
      </div>
      <div className='col-sm-6 col-12'>
        <Field
          name='account.max_no_of_users'
          type='text'
          parse={convertToNumber}
          render={({ input, meta }) => (
            <TextInput
              {...input}
              required={false}
              label='Maximum No.of users'
              errorLabel='Maximum No.of users'
              error={(meta.touched && meta.error) || undefined}
            />
          )}
        />
      </div>
      <div className='col-12'>
        <div className='mb-0dot5 input-field-label'>Clinical Workflows involved</div>
        <div className='row'>
          {clinicalWorkflows.map((workflow) => {
            return (
              <div key={workflow.name} className='col-sm-6 col-12'>
                <Field
                  name={'account.clinicalworkflow'}
                  key={workflow.name}
                  type='checkbox'
                  value={workflow._id}
                  render={({ input }) => (
                    <Checkbox label={convertToCaptilize(workflow.name)} disabled={workflow.is_default} {...input} />
                  )}
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default AccountForm;
