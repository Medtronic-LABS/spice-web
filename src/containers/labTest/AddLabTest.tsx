import { RouteComponentProps, useHistory } from 'react-router-dom';
import { Form, FormRenderProps } from 'react-final-form';
import { FieldArray } from 'react-final-form-arrays';
import arrayMutators from 'final-form-arrays';
import { Fragment, useMemo } from 'react';

import { ILabTestForm, ILabTestFormValues } from '../../store/labTest/types';
import FormContainer from '../../components/formContainer/FormContainer';
import { PROTECTED_ROUTES } from '../../constants/route';
import BinIcon from '../../assets/images/bin.svg';
import LabTestForm from './LabTestForm';
import AddLabTestIcon from '../../assets/images/info-grey.svg';
import PlusIcon from '../../assets/images/plus_blue.svg';

import styles from './AddLabTest.module.scss';
import APPCONSTANTS from '../../constants/appConstants';
import toastCenter, { getErrorToastArgs } from '../../utils/toastCenter';
import { createLabtestRequest } from '../../store/labTest/actions';
import { useDispatch } from 'react-redux';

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
        failureCb: (e) =>
          toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.OOPS, APPCONSTANTS.LABTEST_CREATION_ERROR))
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
                            const isFirstChild = !index;
                            return (
                              <Fragment key={name}>
                                <LabTestForm name={name} editLabTestForm={false}>
                                  <div className='d-flex flex-column'>
                                    {isLastChild && (
                                      <img
                                        src={PlusIcon}
                                        className='theme-text lh-1dot25 pointer me-dot5 fs-1dot5 fw-bold pb-lg-1'
                                        onClick={() =>
                                          fields.push({
                                            ...initialValue[0]
                                          })
                                        }
                                        alt='plus-icon'
                                      />
                                    )}
                                    {(!isFirstChild || Number(fields?.length) > 1) && (
                                      <img
                                        className='me-dot5 danger-text lh-1dot25 pointer'
                                        onClick={() => fields.remove(index)}
                                        src={BinIcon}
                                        alt=''
                                      />
                                    )}
                                  </div>
                                </LabTestForm>
                                {isLastChild ? null : <div className={styles.divider} />}
                              </Fragment>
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
