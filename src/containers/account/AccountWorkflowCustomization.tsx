import { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useHistory, useParams } from 'react-router-dom';
import CustomTable from '../../components/customtable/CustomTable';
import DetailCard from '../../components/detailCard/DetailCard';
import ModalForm from '../../components/modal/ModalForm';
import APPCONSTANTS from '../../constants/appConstants';
import { PROTECTED_ROUTES } from '../../constants/route';
import toastCenter, { getErrorToastArgs } from '../../utils/toastCenter';
import {
  createAccountWorkflowModule,
  fetchClinicalWorkflow,
  updateAccountWorkflowModule,
  deleteAccountWorkflowModule
} from '../../store/account/actions';
import { getClinicalWorkflowSelector } from '../../store/account/selectors';
import { IClinicalWorkflow } from '../../store/account/types';
import { convertToCaptilize } from '../../utils/validation';
import AccountWorkflowForm from './AccountWorkflowForm';
import WorkflowEdit from '../../assets/images/workflow-edit.svg';

interface IMatchParams {
  regionId?: string;
  tenantId: string;
  form: string;
}

interface IModalState {
  isOpen: boolean;
  isEdit: boolean;
  data?: IClinicalWorkflow;
}

const AccountWorkflowCustomization = (): React.ReactElement => {
  const dispatch = useDispatch();
  const history = useHistory();
  const [workflowModal, setWorkflowModal] = useState<IModalState>({
    isOpen: false,
    isEdit: false,
    data: {} as IClinicalWorkflow
  });
  const clinicalWorkflows = useSelector(getClinicalWorkflowSelector);

  const { regionId, tenantId } = useParams<IMatchParams>();

  useEffect(() => {
    if (!clinicalWorkflows.length) {
      getClinicalWorkflow();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [regionId]);

  const getClinicalWorkflow = useCallback(() => {
    if (regionId) {
      dispatch(fetchClinicalWorkflow(regionId || ''));
    }
  }, [dispatch, regionId]);

  const handleRowEdit = ({ index }: { index: number }) => {
    history.push(
      PROTECTED_ROUTES.accordianViewAccountWorlflowCustomizationForm
        .replace(':tenantId', tenantId)
        .replace(':regionId', regionId as string)
        .replace(':form', clinicalWorkflows[index].name)
    );
  };

  const addWorkFlow = () => {
    setWorkflowModal({ isOpen: true, isEdit: false });
  };
  const closeWorkflowModal = () => {
    setWorkflowModal({ isOpen: false, isEdit: false, data: {} as IClinicalWorkflow });
  };
  const handleAddWorkflowSubmit = (account: IClinicalWorkflow) => {
    dispatch(
      createAccountWorkflowModule({
        data: { ...account, country: regionId || '', tenant_id: tenantId },
        successCb: () => {
          toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.ACCOUNT_WORKFLOW_MODULE_CREATE_SUCCESS);
          getClinicalWorkflow();
          closeWorkflowModal();
        },
        failureCb: (e) => {
          toastCenter.error(
            ...getErrorToastArgs(e, APPCONSTANTS.ERROR, APPCONSTANTS.ACCOUNT_WORKFLOW_MODULE_CREATE_FAIL)
          );
        }
      })
    );
  };

  const handleWorkflowEditOpen = (data: IClinicalWorkflow) => {
    setWorkflowModal({ isOpen: true, isEdit: true, data });
  };

  const handleEditWorkflowSubmit = (account: IClinicalWorkflow) => {
    const data = { _id: account._id, view_screens: account.view_screens, tenant_id: tenantId };
    dispatch(
      updateAccountWorkflowModule({
        data,
        successCb: () => {
          toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.ACCOUNT_WORKFLOW_MODULE_UPDATE_SUCCESS);
          getClinicalWorkflow();
          closeWorkflowModal();
        },
        failureCb: (e: any) => {
          toastCenter.error(
            ...getErrorToastArgs(e, APPCONSTANTS.ERROR, APPCONSTANTS.ACCOUNT_WORKFLOW_MODULE_UPDATE_FAIL)
          );
        }
      })
    );
  };

  const handleAccountWorkflowDelete = ({ data: { _id, country } }: any) => {
    dispatch(
      deleteAccountWorkflowModule({
        data: { _id, tenant_id: country },
        successCb: () => {
          toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.ACCOUNT_WORKFLOW_DELETE_SUCCESS);
        },
        failureCb: (e: any) =>
          toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.OOPS, APPCONSTANTS.ACCOUNT_WORKFLOW_DELETE_ERROR))
      })
    );
  };

  const formatName = (account: any) => `${account.name.charAt(0).toUpperCase() + account.name.slice(1)}`;

  return (
    <div className='col-12'>
      <DetailCard
        header='Account Workflow Customization'
        buttonLabel='Add Account Workflow'
        onButtonClick={addWorkFlow}
        isSearch={false}
      >
        <CustomTable
          rowData={clinicalWorkflows}
          columnsDef={[
            {
              id: 1,
              name: 'name',
              label: 'Name',
              width: '200px',
              cellFormatter: formatName
            },
            {
              id: 2,
              name: 'module_type',
              label: 'Type',
              width: '200px',
              cellFormatter: (clinicalWorkflow: IClinicalWorkflow) =>
                convertToCaptilize(clinicalWorkflow?.module_type || '')
            }
          ]}
          actionFormattor={{
            hideEditIcon: (rowData: IClinicalWorkflow) => rowData.module_type === 'clinical',
            hideDeleteIcon: (rowData: IClinicalWorkflow) => rowData.module_type === 'clinical',
            hideCustomIcon: (rowData: IClinicalWorkflow) => rowData.module_type === 'clinical'
          }}
          isEdit={true}
          onRowEdit={handleWorkflowEditOpen}
          onCustomConfirmed={handleRowEdit}
          customIcon={WorkflowEdit}
          customTitle='Customize Workflow'
          isCustom={true}
          customIconStyle={{ width: 22 }}
          isDelete={true}
          onDeleteClick={handleAccountWorkflowDelete}
          confirmationTitle={APPCONSTANTS.ACCOUNT_WORKFLOW_DELETE_CONFIRMATION}
          deleteTitle={APPCONSTANTS.ACCOUNT_WORKFLOW_DELETE_TITLE}
        />
      </DetailCard>
      <ModalForm
        show={workflowModal.isOpen}
        title={`${workflowModal.isEdit ? 'Edit' : 'Add'} Account Workflow`}
        cancelText='Cancel'
        submitText='Submit'
        handleCancel={closeWorkflowModal}
        handleFormSubmit={workflowModal.isEdit ? handleEditWorkflowSubmit : handleAddWorkflowSubmit}
        initialValues={workflowModal.isEdit ? workflowModal.data : {}}
        render={() => <AccountWorkflowForm isEdit={workflowModal.isEdit} />}
        size='modal-lg'
      />
    </div>
  );
};

export default AccountWorkflowCustomization;
