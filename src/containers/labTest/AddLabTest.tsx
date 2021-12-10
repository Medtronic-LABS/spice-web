import { RouteComponentProps, useHistory } from 'react-router-dom';
import { Form, FormRenderProps } from 'react-final-form';
import { FieldArray } from 'react-final-form-arrays';
import arrayMutators from 'final-form-arrays';
import { useMemo } from 'react';

import { ILabTestForm, ILabTestFormValues } from '../../store/labTest/types';
import FormContainer from '../../components/formContainer/FormContainer';
import { PROTECTED_ROUTES } from '../../constants/route';
import BinIcon from '../../assets/images/bin.svg';
import LabTestForm from './LabTestForm';
import AddLabTestIcon from '../../assets/images/info-grey.svg';

import styles from './AddLabTest.module.scss';
import APPCONSTANTS from '../../constants/appConstants';
import toastCenter from '../../utils/toastCenter';
import { createLabtestRequest } from '../../store/labTest/actions';
import { useDispatch } from 'react-redux';
import ERRORS from '../../constants/error';

interface IMatchParams {
  regionId: string;
  tenantId: string;
}

export interface ILabTestsFormValues {
  labTests: ILabTestFormValues[];
}

interface IMatchProps extends RouteComponentProps<IMatchParams> {}

/**
 * Renders the form for Labtest list's add lab test
 */
const AddLabTest = (props: IMatchProps): React.ReactElement => {
  const history = useHistory();
  const formName = 'labTests';
  const dispatch = useDispatch();

  const initialValue = useMemo<Array<Partial<ILabTestForm>>>(
    // memoizing the initial value to prevent infinite render cycles
    () => [
      {
        name: '',
        unit: '',
        gender: '',
        minimum_value: '',
        maximum_value: ''
      }
    ],
    []
  );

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
  const onSubmit = ({ labTests }: ILabTestsFormValues) => {
    const data = labTests.map((labTest: ILabTestFormValues) => {
      return {
        name: labTest.name,
        unit: labTest.unit,
        maximum_value: labTest.maximum_value,
        minimum_value: labTest.minimum_value,
        gender: labTest.gender.value,
        country: props.match.params.regionId,
        tenant_id: props.match.params.tenantId
      };
    });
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
        failureCb: (e) => {
          if (e.message === ERRORS.NETWORK_ERROR.message) {
            toastCenter.error(APPCONSTANTS.NETWORK_ERROR, APPCONSTANTS.CONNECTION_LOST);
          } else {
            toastCenter.error(APPCONSTANTS.OOPS, e.message);
          }
        }
      })
    );
  };
  return (
    <div className={styles.addLabtestContainer}>
      <div className={`${styles.addLabtestWrapper} mx-auto pb-3dot125`}>
        <Form
          onSubmit={onSubmit}
          mutators={{
            ...arrayMutators
          }}
          render={({ handleSubmit, form }: FormRenderProps<ILabTestsFormValues>) => {
            return (
              <form onSubmit={handleSubmit}>
                <div className='row'>
                  <div className='col-12'>
                    <FormContainer label='Basic Details' icon={AddLabTestIcon}>
                      <FieldArray name={formName} initialValue={initialValue}>
                        {({ fields }) =>
                          fields.map((name, index) => {
                            const isLastChild = (fields?.length || 0) === index + 1;
                            return (
                              <div key={name}>
                                <LabTestForm name={name} editLabTestForm={false}>
                                  <div
                                    className={`col-12 d-flex justify-content-between mt-dot5 ${
                                      isLastChild ? '' : 'mb-2'
                                    }`}
                                  >
                                    {isLastChild ? (
                                      <div
                                        className='theme-text lh-1dot25 pointer d-flex align-items-center'
                                        onClick={() =>
                                          fields.push({
                                            ...initialValue[0]
                                          })
                                        }
                                      >
                                        <div className='me-dot5 fs-1dot5 fw-bold pb-1px'>+</div>
                                      </div>
                                    ) : (
                                      <div
                                        className='danger-text lh-1dot25 pointer'
                                        onClick={() => fields.remove(index)}
                                      >
                                        <img className='me-dot5' src={BinIcon} alt='' />
                                      </div>
                                    )}
                                  </div>
                                </LabTestForm>
                                {isLastChild ? null : <div className='divider mx-neg-1dot25' />}
                              </div>
                            );
                          })
                        }
                      </FieldArray>
                    </FormContainer>
                  </div>
                </div>
                <div className='col-12 mt-1dot25 d-flex'>
                  <button type='button' className='btn secondary-btn me-dot625 px-1dot125 ms-auto' onClick={onCancel}>
                    Cancel
                  </button>
                  <button type='submit' className='btn primary-btn px-1dot75'>
                    Submit
                  </button>
                </div>
              </form>
            );
          }}
        />
      </div>
    </div>
  );
};

export default AddLabTest;
