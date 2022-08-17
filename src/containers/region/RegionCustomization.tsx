import { useRef, useState } from 'react';
import { useHistory, useParams } from 'react-router-dom';
import IconLegal from '../../assets/images/icon-legal.svg';
import CustomTable from '../../components/customtable/CustomTable';
import DetailCard from '../../components/detailCard/DetailCard';
import APPCONSTANTS from '../../constants/appConstants';
import { PROTECTED_ROUTES } from '../../constants/route';
import { getOpenedConsentFormName } from '../../utils/consentFormHelpers';
import ConsentForm from '../ConsentForm/ConsentForm';

interface IMatchParams {
  regionId?: string;
  tenantId: string;
}

export const FormTypes = {
  Screening: 'screening',
  Enrollment: 'enrollment',
  Assessment: 'assessment'
};

const RegionCustomization = (): React.ReactElement => {
  const history = useHistory();
  const { regionId, tenantId } = useParams<IMatchParams>();
  const [openConsentForm, setOpenConsentForm] = useState(false);
  const [editorContent, setEditorContent] = useState('');
  const formTypeLabel = useRef('');

  const formTypeCalculation = (index: number) => {
    switch (index) {
      case 0:
        return FormTypes.Screening;
      case 1:
        return FormTypes.Enrollment;
      case 2:
        return FormTypes.Assessment;
      default:
        return '';
    }
  };

  const handleRowEdit = ({ index }: { index: number }) => {
    const formType = formTypeCalculation(index);
    history.push(
      PROTECTED_ROUTES.accordianViewRegionCustomizationForm
        .replace(':tenantId', tenantId)
        .replace(':regionId', regionId as string)
        .replace(':form', formType)
    );
  };

  const handleConsentFormOpen = (data: { name: string; index: number }) => {
    formTypeLabel.current = getOpenedConsentFormName(data.name);
    setOpenConsentForm(true);
  };

  const handleConsentFormClose = () => {
    setOpenConsentForm(false);
  };

  const submitConsentForm = () => {
    try {
    } catch (error: any) {}
  };

  return (
    <>
      <div className='col-12'>
        <DetailCard header='Region Customization' isSearch={false}>
          <CustomTable
            rowData={APPCONSTANTS.REGION_CUSTOMIZATION_SCREENS}
            columnsDef={[
              {
                id: 1,
                name: 'name',
                label: 'Name',
                width: '200px'
              }
            ]}
            isEdit={true}
            isDelete={false}
            onRowEdit={handleRowEdit}
            onCustomConfirmed={handleConsentFormOpen}
            customIcon={IconLegal}
            isCustom={true}
          />
        </DetailCard>
        {openConsentForm && (
          <ConsentForm
            editorContent={editorContent}
            setEditorContent={setEditorContent}
            title={formTypeLabel.current + ' - Consent Form'}
            isAccount={false}
            handleClose={handleConsentFormClose}
            submitConsentForm={submitConsentForm}
          />
        )}
      </div>
    </>
  );
};

export default RegionCustomization;
