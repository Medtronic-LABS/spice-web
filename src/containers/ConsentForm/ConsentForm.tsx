import { useState } from 'react';
import SelectInput from '../../components/formFields/SelectInput';
import ModalViewer from '../../components/modal/ModalViewer';
import styles from './ConsentForm.module.scss';
export interface IProps {
  title: string;
  handleClose: () => void;
  submitConsentForm: () => void;
  editorContent: string;
  setEditorContent: any;
  isAccount?: boolean;
}

const ConsentForm = ({
  title,
  handleClose,
  submitConsentForm,
  isAccount = true,
  editorContent,
  setEditorContent
}: IProps) => {
  const [isFormTypeSelected, setIsFormTypeSelected] = useState(false);
  const formTypeLabel = isFormTypeSelected ? 'Form Type' : 'Please select a form type';

  const onChange = (e: { name: string; id: string }) => {
    setIsFormTypeSelected(true);
  };

  return (
    <ModalViewer show={true} title={title} handleCancel={handleClose} size='modal-lg'>
      <>
        {isAccount && (
          <div className='d-flex'>
            <div className={styles['consent-form-title']}>
              <label>{formTypeLabel}</label>
            </div>
            <div className={styles['consent-form-select']}>
              <SelectInput
                id={'input'}
                label={''}
                required={false}
                disabled={false}
                input={{ onChange }}
                labelKey={'name'}
                valueKey={'id'}
                options={[
                  { name: 'Screening', id: '0' },
                  { name: 'Enrollment', id: '1' }
                ]}
              />
            </div>
          </div>
        )}
        <div className='d-flex justify-content-end m-0dot5'>
          <button onClick={handleClose} className='btn secondary-btn me-0dot5'>
            Cancel
          </button>
          <button disabled={isAccount && !isFormTypeSelected} onClick={submitConsentForm} className='btn primary-btn'>
            Submit
          </button>
        </div>
      </>
    </ModalViewer>
  );
};

export default ConsentForm;
