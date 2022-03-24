import { useHistory, useParams } from 'react-router-dom';
import CustomTable from '../../components/customtable/CustomTable';
import DetailCard from '../../components/detailCard/DetailCard';
import { PROTECTED_ROUTES } from '../../constants/route';

interface IMatchParams {
  regionId?: string;
  tenantId: string;
}

const RegionCustomization = (): React.ReactElement => {
  const history = useHistory();
  const { regionId, tenantId } = useParams<IMatchParams>();

  const handleRowEdit = () => {
    history.push(
      PROTECTED_ROUTES.accordianViewSceeningForm.replace(':tenantId', tenantId).replace(':regionId', regionId as string)
    );
  };

  return (
    <div className='col-12'>
      <DetailCard header='Region Customization' isSearch={false}>
        <CustomTable
          rowData={[{ name: 'Screening Form' }, { name: 'Enrollment Form' }, { name: 'Assessment Form' }]}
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
