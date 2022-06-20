import { Field } from 'react-final-form';

import TextInput from '../../components/formFields/TextInput';
import { composeValidators, required, minLength, convertToCaptilize } from '../../utils/validation';

/**
 * Form for Account workflow Details
 * @param param0
 * @returns {React.ReactElement}
 */
const AccountWorkflowForm = (): React.ReactElement => {
  return (
    <div className='row gx-1dot25'>
      <div className='col-12 col-md-6'>
        <Field
          name='account.workflowName'
          type='text'
          validate={composeValidators(required, minLength(2))}
          format={convertToCaptilize}
          render={({ input, meta }) => (
            <TextInput
              {...input}
              label='Account Workflow Name'
              errorLabel='account workflow name'
              error={(meta.touched && meta.error) || undefined}
            />
          )}
        />
      </div>
    </div>
  );
};

export default AccountWorkflowForm;
