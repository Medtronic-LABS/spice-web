import { RouteComponentProps, useHistory, useParams } from 'react-router-dom';
import { Form, FormRenderProps } from 'react-final-form';
import arrayMutators from 'final-form-arrays';
import { useDispatch, useSelector } from 'react-redux';

import { ILabResult, ILabTest, ILabTestFormValues } from '../../store/labTest/types';
import FormContainer from '../../components/formContainer/FormContainer';
import Loader from '../../components/loader/Loader';
import { PROTECTED_ROUTES } from '../../constants/route';
import LabTestForm from './LabTestForm';
import AddLabTestIcon from '../../assets/images/info-grey.svg';
import APPCONSTANTS from '../../constants/appConstants';
import toastCenter, { getErrorToastArgs } from '../../utils/toastCenter';
import { createLabtestRequest, fetchLabtestByIdRequest, updateLabtestRequest } from '../../store/labTest/actions';
import { labtestLoadingSelector } from '../../store/labTest/selectors';
import { useEffect, useRef } from 'react';
import { FormApi } from 'final-form';
import LabTestResultForm from './LabTestResultForm';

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
  const { labTestId, labTestTenantId } = useParams<any>();
  const formRef = useRef<FormApi<any>>();
  const labTestTobeEdited = useRef<Partial<ILabTest>>({});
  const testResultcache = useRef<ILabResult[]>([]);

  useEffect(() => {
    if (labTestId && labTestTenantId) {
      dispatch(
        fetchLabtestByIdRequest({
          payload: { _id: labTestId, tenant_id: labTestTenantId },
          successCb: (labTest: ILabTest) => {
            try {
              labTest = { ...labTest, lab_results: (labTest as any).labtest_result };
              delete (labTest as any).labtest_result;
              labTestTobeEdited.current = labTest;
              testResultcache.current = [...(labTestTobeEdited.current.lab_results || [])];
              formRef.current?.change('name', labTest.name);
              formRef.current?.change('is_active', labTest.is_active);
              formRef.current?.change('lab_results', [...(labTest.lab_results || [])]);
            } catch (e) {
              console.error(e);
            }
          },
          failureCb: (e) => {
            toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.OOPS, APPCONSTANTS.LABTEST_UPDATE_FAIL));
          }
        })
      );
    }
  }, [dispatch, labTestId, labTestTenantId]);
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
  const onAdd = (labTests: ILabTestFormValues) => {
    labTests.lab_results = labTests.lab_results?.map((result) => ({
      ...result,
      display_order: Number(result.display_order) ? Number(result.display_order) : 0
    }));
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

  const onEdit = (labTest: ILabTestFormValues) => {
    labTest = { ...labTest };
    const resultToIdMap: { [k: string]: ILabResult } = {};
    const resultToNameMap: { [k: string]: ILabResult } = {};
    testResultcache.current?.forEach((result: ILabResult) => {
      resultToIdMap[result._id as string] = result;
      resultToNameMap[result.name as string] = result;
    });
    labTest.lab_results = labTest.lab_results || [];
    // iterating and deleting the property that are updated from resultToIdMap,
    // which results in only the results that are deleted remains in the map
    labTest.lab_results = labTest.lab_results?.map((result: ILabResult) => {
      if (result?._id) {
        delete resultToIdMap[result._id];
      } else if (resultToNameMap[result.name]) {
        // there is a case where user will delete a result and create a new result with same name
        // in that case we are simulating it as updating the existing result
        // results that are created in same name as that of one which is deleted
        // will pass this if block and executes this
        delete resultToIdMap[resultToNameMap[result.name]._id as string];
        return {
          ...resultToNameMap[result.name],
          ...result,
          display_order: Number(result.display_order) ? Number(result.display_order) : 0,
          is_deleted: false
        };
      }
      return {
        ...result,
        display_order: Number(result.display_order) ? Number(result.display_order) : 0,
        is_deleted: false
      };
    });
    // Rmeaining delted results also pushed into the update payload with is_deleted=true
    Object.values(resultToIdMap).forEach((result: ILabResult) => {
      (labTest.lab_results as ILabResult[]).push({
        ...result,
        is_deleted: true,
        display_order: Number(result.display_order) ? Number(result.display_order) : 0
      });
    });
    const data = {
      ...labTestTobeEdited.current,
      ...labTest,
      country: props.match.params.regionId
    };
    dispatch(
      updateLabtestRequest({
        data: data as ILabTest,
        successCb: () => {
          toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.LABTEST_UPDATE_SUCCESS);
          props.history.push(
            PROTECTED_ROUTES.labTestByRegion
              .replace(':regionId', props.match.params.regionId)
              .replace(':tenantId', props.match.params.tenantId)
          );
        },
        failureCb: (e) =>
          toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.OOPS, APPCONSTANTS.LABTEST_UPDATE_FAIL))
      })
    );
  };

  return (
    <>
      {loading && <Loader />}
      <Form
        onSubmit={labTestId ? onEdit : onAdd}
        mutators={{
          ...arrayMutators
        }}
        initialValues={{ is_active: true }}
        render={({ handleSubmit, valid, form }: FormRenderProps<ILabTestFormValues>) => {
          formRef.current = form;
          return (
            <form onSubmit={handleSubmit}>
              <FormContainer label='Lab Test Details' icon={AddLabTestIcon}>
                <LabTestForm form={form} isEdit={!!labTestId} isValid={valid} />
                <LabTestResultForm form={form} isSiteUser={true} enableAutoPopulate={true} entityName='site' />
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
          );
        }}
      />
    </>
  );
};

export default AddLabTest;
