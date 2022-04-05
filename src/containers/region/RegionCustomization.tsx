import { useHistory, useParams } from 'react-router-dom';
import CustomTable from '../../components/customtable/CustomTable';
import DetailCard from '../../components/detailCard/DetailCard';
import APPCONSTANTS from '../../constants/appConstants';
import { PROTECTED_ROUTES } from '../../constants/route';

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

  const handleRowEdit = ({ index }: { index: number }) => {
    let formType = '';
    switch (index) {
      case 0:
        formType = FormTypes.Screening;
        break;
      case 1:
        formType = FormTypes.Enrollment;
        break;
      case 2:
        formType = FormTypes.Assessment;
        break;
      default:
        break;
    }
    history.push(
      PROTECTED_ROUTES.accordianViewCustomizationForm
        .replace(':tenantId', tenantId)
        .replace(':regionId', regionId as string)
        .replace(':form', formType as string)
    );
  };

  return (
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
        />
      </DetailCard>
    </div>
  );
};

export default RegionCustomization;
