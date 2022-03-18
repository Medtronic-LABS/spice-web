import { RouteComponentProps, useHistory } from 'react-router-dom';
import { Form, FormRenderProps } from 'react-final-form';
import arrayMutators from 'final-form-arrays';
import { useDispatch, useSelector } from 'react-redux';

import { ILabTestFormValues } from '../../store/labTest/types';
import FormContainer from '../../components/formContainer/FormContainer';
import Loader from '../../components/loader/Loader';
import { PROTECTED_ROUTES } from '../../constants/route';
import LabTestForm from './LabTestForm';
import AddLabTestIcon from '../../assets/images/info-grey.svg';
import APPCONSTANTS from '../../constants/appConstants';
import toastCenter, { getErrorToastArgs } from '../../utils/toastCenter';
import { createLabtestRequest } from '../../store/labTest/actions';
import { labtestLoadingSelector } from '../../store/labTest/selectors';

interface IMatchParams {
  regionId: string;
  tenantId: string;
}

interface IMatchProps extends RouteComponentProps<IMatchParams> {}

/**
 * Renders the form for labtest create. Here there is an option to add multiple lab test at a time.
 * Also this function performs the duplicate check for each new row. After a duplication check
 * we can able to change the given details in any of row. During that circumstances the duplicate
 * check will performed once again based on user action.
 */
const AddLabTest = (props: IMatchProps): React.ReactElement => {
  const history = useHistory();
  const dispatch = useDispatch();
  const loading = useSelector(labtestLoadingSelector);

  /**
   * Handler for form cancel
   */
  const onCancel = () => {
    history.push(
      PROTECTED_ROUTES.labTestByRegion
        .replace(':regionId', props.match.params.regionId)
        .replace(':tenantId', props.match.params.tenantId)
    );
  };
  /**
   * Handler for form submition action
   * @param values
   */
  const onSubmit = (labTests: ILabTestFormValues) => {
    const data = {
      ...labTests,
      country: props.match.params.regionId,
      tenant_id: props.match.params.tenantId
    };
    dispatch(
      createLabtestRequest({
        data,
        successCb: () => {
          toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.LABTEST_CREATION_SUCCESS);
          history.push(
            PROTECTED_ROUTES.labTestByRegion
              .replace(':regionId', props.match.params.regionId)
              .replace(':tenantId', props.match.params.tenantId)
          );
        },
        failureCb: (e) =>
          toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.OOPS, APPCONSTANTS.LABTEST_CREATION_ERROR))
      })
    );
  };

  return (
    <>
      {loading && <Loader />}
      <Form
        onSubmit={onSubmit}
        mutators={{
          ...arrayMutators
        }}
        initialValues={{ is_active: true }}
        render={({ handleSubmit, form }: FormRenderProps<ILabTestFormValues>) => (
          <form onSubmit={handleSubmit}>
            <FormContainer label='Basic Details' icon={AddLabTestIcon}>
              <LabTestForm form={form} isEdit={false} />
            </FormContainer>
            <div className='mt-1dot25 d-flex'>
              <button type='button' className='btn secondary-btn me-dot625 px-1dot125 ms-auto' onClick={onCancel}>
                Cancel
              </button>
              <button type='submit' className='btn primary-btn px-1dot75'>
                Submit
              </button>
            </div>
          </form>
        )}
      />
    </>
  );
};

export default AddLabTest;
