import React, { useCallback, useEffect, useRef } from 'react';
import CustomTable from '../../components/customtable/CustomTable';
import DetailCard from '../../components/detailCard/DetailCard';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMedicationListReq } from '../../store/medication/actions';
import ERRORS from '../../constants/error';
import APPCONSTANTS from '../../constants/appConstants';
import toastCenter from '../../utils/toastCenter';
import { IMedicationList } from '../../store/medication/types';
import { getMedicationListSelector } from '../../store/medication/selectors';
import { useHistory, useParams } from 'react-router';
import { PROTECTED_ROUTES } from '../../constants/route';
import sessionStorageServices from '../../global/sessionStorageServices';

/**
 * Shows the medication list
 * Provides search feature in medication
 * Provides edit feature for medication list
 * @returns {React.ReactElement}
 */
const MedicationList = (): React.ReactElement => {
  const dispatch = useDispatch();
  const medicationList = useSelector(getMedicationListSelector);

  const { regionId }: { regionId: string } = useParams();
  const history = useHistory();

  const handleAddMedication = () => {
    history.push(PROTECTED_ROUTES.createMedication);
  };

  const openEditModal = (value: IMedicationList) => {
    return;
  };

  useEffect(() => {
    dispatch(
      fetchMedicationListReq({
        skip: 0,
        limit: APPCONSTANTS.MEDICATION_LIST_PER_PAGE,
        search: '',
        payload: {
          tenantId: regionId,
          countryId: sessionStorageServices.getItem(APPCONSTANTS.FORM_ID)
        },
        failureCb: (e) => {
          if (e.message === ERRORS.NETWORK_ERROR.message) {
            toastCenter.error(APPCONSTANTS.NETWORK_ERROR, APPCONSTANTS.CONNECTION_LOST);
          } else {
            toastCenter.error(APPCONSTANTS.OOPS, APPCONSTANTS.MEDICATION_LIST_FETCH_ERROR);
          }
        }
      })
    );
  }, [dispatch, regionId]);

  const searchText = useRef<string>('');
  const handleSearch = useCallback(
    (search: string) => {
      searchText.current = search;
      dispatch(
        fetchMedicationListReq({
          skip: 0,
          limit: APPCONSTANTS.MEDICATION_LIST_PER_PAGE,
          search,
          payload: {
            tenantId: regionId,
            countryId: regionId
          },
          failureCb: (e) => {
            if (e.message === ERRORS.NETWORK_ERROR.message) {
              toastCenter.error(APPCONSTANTS.NETWORK_ERROR, APPCONSTANTS.CONNECTION_LOST);
            } else {
              toastCenter.error(APPCONSTANTS.OOPS, APPCONSTANTS.REGION_FETCH_ERROR);
            }
          }
        })
      );
    },
    [dispatch, regionId]
  );

  const formatName = (medication: IMedicationList) => {
    return medication.medication.name;
  };
  const formatBrand = (medication: IMedicationList) => {
    return medication.brand.name;
  };
  const formatClassification = (medication: IMedicationList) => {
    return medication.classification.name;
  };
  const formatDosageForm = (medication: IMedicationList) => {
    return medication.dosage_form.name;
  };

  return (
    <div className='col-lg-12'>
      <div className='mt-0'>
        <DetailCard
          buttonLabel='Add Medication'
          header='Medication List'
          isSearch={true}
          onSearch={handleSearch}
          onButtonClick={handleAddMedication}
        >
          <CustomTable
            rowData={medicationList}
            columnsDef={[
              { id: 1, name: 'medication', label: 'Name', width: '125px', cellFormatter: formatName },
              {
                id: 2,
                name: 'classification.name',
                label: 'Classification',
                width: '150px',
                cellFormatter: formatBrand
              },
              {
                id: 3,
                name: 'brand.name',
                label: 'Brand Name',
                width: '150px',
                cellFormatter: formatClassification
              },
              {
                id: 4,
                name: 'dosage_form.name',
                label: 'Dosage Form',
                width: '150px',
                cellFormatter: formatDosageForm
              }
            ]}
            isEdit={true}
            isDelete={true}
            onRowEdit={openEditModal}
          />
        </DetailCard>
      </div>
    </div>
  );
};

export default MedicationList;
