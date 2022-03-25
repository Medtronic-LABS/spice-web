import { useHistory, useParams } from 'react-router-dom';
import CustomTable from '../../components/customtable/CustomTable';
import DetailCard from '../../components/detailCard/DetailCard';
import APPCONSTANTS from '../../constants/appConstants';
import { PROTECTED_ROUTES } from '../../constants/route';

interface IMatchParams {
  regionId?: string;
  tenantId: string;
}

const RegionCustomization = (): React.ReactElement => {
  const history = useHistory();
  const { regionId, tenantId } = useParams<IMatchParams>();

  const handleRowEdit = (e: { name: string; index: number }) => {
    const url = ((e.index === 0 && PROTECTED_ROUTES.accordianViewSceeningForm) ||
      (e.index === 1 && PROTECTED_ROUTES.accordianViewEnrolmentForm) ||
      (e.index === 2 && PROTECTED_ROUTES.accordianViewAssessmentForm)) as string;
    history.push(url.replace(':tenantId', tenantId).replace(':regionId', regionId as string));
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
