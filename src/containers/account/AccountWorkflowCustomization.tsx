import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useHistory, useParams } from 'react-router-dom';
import CustomTable from '../../components/customtable/CustomTable';
import DetailCard from '../../components/detailCard/DetailCard';
import ModalForm from '../../components/modal/ModalForm';
import { PROTECTED_ROUTES } from '../../constants/route';
import { fetchClinicalWorkflow } from '../../store/account/actions';
import { getClinicalWorkflowSelector } from '../../store/account/selectors';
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

  useEffect(() => {
    if (!clinicalWorkflows.length) {
      dispatch(fetchClinicalWorkflow());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const { regionId, tenantId } = useParams<IMatchParams>();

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
  const handleAddWorkflowSubmit = () => {
    // To Be Done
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
            }
          ]}
          isEdit={true}
          isDelete={false}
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
