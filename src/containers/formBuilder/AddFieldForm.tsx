import { FormApi } from 'final-form';
import { Component } from 'react';
import { Field, Form } from 'react-final-form';
import SelectInput from '../../components/formFields/SelectInput';
import { required } from '../../utils/validation';
import { creatableViews } from './config/config';
import registeredFields from './registeredFields';

interface IFormValues {
  field: string;
  view: string;
}

interface IAddFieldFormProps {
  onSubmit: (value: IFormValues) => void;
  fieldOptions?: any[];
  formRef: (data: { resetForm: () => void }) => void;
  initialValue: { family: string };
}

export default class AddFieldForm extends Component<IAddFieldFormProps> {
  public form?: FormApi<any>;

  public resetForm = () => {
    this.form?.reset();
    this.form?.resetFieldState('field');
    this.form?.resetFieldState('view');
  };

  render() {
    const { onSubmit, formRef, fieldOptions, initialValue } = this.props;
    return (
      <Form
        onSubmit={onSubmit}
        initialValues={initialValue}
        render={({ handleSubmit, form }) => {
          this.form = form;
          formRef?.({ resetForm: this.resetForm });
          return (
            <form onSubmit={handleSubmit}>
              <div className='row gy-1 align-items-center py-1 pe-2'>
                <div className='col-12 primary-title highlight-text'>Add New Field</div>
                <div className='col-4'>
                  <Field
                    name='field'
                    validate={required}
                    render={({ input, meta }) => (
                      <SelectInput
                        input={input}
                        label='Select Field'
                        options={fieldOptions || registeredFields}
                        valueKey='key'
                        labelKey='label'
                        errorLabel='field'
                        error={(meta.touched && meta.error) || undefined}
                      />
                    )}
                  />
                </div>
                <div className='col-4'>
                  <Field
                    name='view'
                    validate={required}
                    render={({ input, meta }) => (
                      <SelectInput
                        input={input}
                        label='Select View'
                        options={creatableViews}
                        valueKey='value'
                        labelKey='label'
                        errorLabel='view'
                        error={(meta.touched && meta.error) || undefined}
                      />
                    )}
                  />
                </div>
                <div className='col-4 d-flex justify-content-end'>
                  <button className='btn primary-btn' type='submit'>
                    Add Field
                  </button>
                </div>
              </div>
            </form>
          );
        }}
      />
    );
  }
}
