import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useHistory, useParams } from 'react-router-dom';
import CustomTable from '../../components/customtable/CustomTable';
import DetailCard from '../../components/detailCard/DetailCard';
import ModalForm from '../../components/modal/ModalForm';
import APPCONSTANTS from '../../constants/appConstants';
import { PROTECTED_ROUTES } from '../../constants/route';
import toastCenter, { getErrorToastArgs } from '../../utils/toastCenter';
import { createAccountWorkflowModule, fetchClinicalWorkflow } from '../../store/account/actions';
import { getClinicalWorkflowSelector } from '../../store/account/selectors';
import { IClinicalWorkflow } from '../../store/account/types';
import { convertToCaptilize } from '../../utils/validation';
import AccountWorkflowForm from './AccountWorkflowForm';

interface IMatchParams {
  regionId?: string;
  tenantId: string;
  form: string;
}

interface IModalState {
  isOpen: boolean;
}

const AccountWorkflowCustomization = (): React.ReactElement => {
  const dispatch = useDispatch();
  const history = useHistory();
  const clinicalWorkflows = useSelector(getClinicalWorkflowSelector);
  const [addWorkflowModal, setAddWorkflowModal] = useState<IModalState>({
    isOpen: false
  });

  const { regionId, tenantId } = useParams<IMatchParams>();
  useEffect(() => {
    if (regionId && !clinicalWorkflows.length) {
      dispatch(fetchClinicalWorkflow(regionId || ''));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [regionId]);

  const handleRowEdit = ({ index }: { index: number }) => {
    history.push(
      PROTECTED_ROUTES.accordianViewAccountWorlflowCustomizationForm
        .replace(':tenantId', tenantId)
        .replace(':regionId', regionId as string)
        .replace(':form', clinicalWorkflows[index].name)
    );
  };

  const addWorkFlow = () => {
    setAddWorkflowModal({ isOpen: true });
  };
  const closeAddWorkflowModal = () => {
    setAddWorkflowModal({ isOpen: false });
  };
  const handleAddWorkflowSubmit = ({ account }: { account: any }) => {
    dispatch(
      createAccountWorkflowModule({
        data: { ...account, country: regionId, tenant_id: tenantId },
        successCb: () => {
          toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.ACCOUNT_WORKFLOW_MODULE_CREATE_SUCCESS);
          closeAddWorkflowModal();
        },
        failureCb: (e) => {
          toastCenter.error(
            ...getErrorToastArgs(e, APPCONSTANTS.ERROR, APPCONSTANTS.ACCOUNT_WORKFLOW_MODULE_CREATE_FAIL)
          );
        }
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
          isEdit={true}
          isDelete={false}
          hideEditIcon={(rowData: IClinicalWorkflow) => rowData.module_type === 'clinical'}
          onRowEdit={handleRowEdit}
        />
      </DetailCard>
      <ModalForm
        show={addWorkflowModal.isOpen}
        title={'Add Account Workflow'}
        cancelText='Cancel'
        submitText='Submit'
        handleCancel={closeAddWorkflowModal}
        handleFormSubmit={handleAddWorkflowSubmit}
        initialValues={{}}
        render={() => <AccountWorkflowForm />}
        size='modal-lg'
      />
    </div>
  );
};

export default AccountWorkflowCustomization;
