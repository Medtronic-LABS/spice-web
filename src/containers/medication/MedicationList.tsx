import React, { useCallback, useEffect, useState } from 'react';
import CustomTable from '../../components/customtable/CustomTable';
import DetailCard from '../../components/detailCard/DetailCard';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMedicationListReq } from '../../store/medication/actions';
import ERRORS from '../../constants/error';
import APPCONSTANTS from '../../constants/appConstants';
import toastCenter from '../../utils/toastCenter';
import { IMedicationList } from '../../store/medication/types';
import {
  getMedicationListCountSelector,
  getMedicationListSelector,
  getMedicationLoadingSelector
} from '../../store/medication/selectors';
import { useHistory, useParams } from 'react-router';
import { PROTECTED_ROUTES } from '../../constants/route';
import sessionStorageServices from '../../global/sessionStorageServices';
import Loader from '../../components/loader/Loader';
import ModalForm from '../../components/modal/ModalForm';
import MedicationForm from './MedicationForm';
import arrayMutators from 'final-form-arrays';

/**
 * Shows the medication list
 * Provides search feature in medication
 * Provides edit feature for medication list
 * @returns {React.ReactElement}
 */
const MedicationList = (): React.ReactElement => {
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(APPCONSTANTS.ROWS_PER_PAGE_OF_TABLE);
  const [searchTerm, setSearchTerm] = useState('');

  const [isOpenMedicationModal, setOpenMedicationModal] = useState(false);
  const [medicationInitialValues, setMedicationInitialValues] = useState({});

  const dispatch = useDispatch();
  const medicationList = useSelector(getMedicationListSelector);
  const loading = useSelector(getMedicationLoadingSelector);
  const listCount = useSelector(getMedicationListCountSelector);

  const { regionId }: { regionId: string } = useParams();
  const history = useHistory();

  const handleAddMedication = () => {
    const url = PROTECTED_ROUTES.createMedication;
    const createMedicationURL = url.replace(':regionId', regionId);
    history.push(createMedicationURL);
  };

  const handleMedicationDelete = () => {
    // TODO: delete medication
  };

  const openEditModal = (value: any) => {
    setOpenMedicationModal(true);
    const editValue = {
      ...value,
      name: value?.medication?.name,
      brand: { brand: value?.brand },
      classification: { classification: value?.classification }
    };
    setMedicationInitialValues(editValue);
  };

  const handleCancelClick = () => {
    setOpenMedicationModal(false);
    setMedicationInitialValues({});
  };

  const handleMedicationSubmit = ({ medication }: any) => {
    // TODO: api integration ticket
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

  const fetchList = useCallback(
    (pageNo: number, rowPerPage: number, searchString: string = searchTerm) => {
      dispatch(
        fetchMedicationListReq({
          skip: (pageNo - 1) * rowPerPage,
          limit: rowPerPage,
          search: searchString,
          payload: {
            tenantId: regionId,
            countryId: regionId
          },
          failureCb: (e) => {
            if (e.message === ERRORS.NETWORK_ERROR.message) {
              toastCenter.error(APPCONSTANTS.NETWORK_ERROR, APPCONSTANTS.CONNECTION_LOST);
            } else {
              toastCenter.error(APPCONSTANTS.OOPS, APPCONSTANTS.MEDICATION_FETCH_ERROR);
            }
          }
        })
      );
    },
    [dispatch, regionId, searchTerm]
  );

  const handleSearch = useCallback(
    (search: string) => {
      setPage(1);
      setSearchTerm(search);
      fetchList(1, rowsPerPage, search);
    },
    [fetchList, rowsPerPage]
  );

  const onPageChange = (pageNo: number, rowPerPage: number | undefined = APPCONSTANTS.ROWS_PER_PAGE_OF_TABLE) => {
    setPage(pageNo);
    setRowsPerPage(rowPerPage);
    fetchList(pageNo, rowPerPage);
  };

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

  const editModalRender = (form: any) => {
    return <MedicationForm form={form} initialEditValue={medicationInitialValues} isAdd={true} />;
  };

  return (
    <>
      {loading && <Loader />}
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
              page={page}
              rowsPerPage={rowsPerPage}
              count={listCount}
              onDeleteClick={handleMedicationDelete}
              handlePageChange={onPageChange}
            />
          </DetailCard>
        </div>
      </div>
      <ModalForm
        show={isOpenMedicationModal}
        title={`Edit Medication Details`}
        cancelText='Cancel'
        submitText='Save Changes'
        handleCancel={handleCancelClick}
        handleFormSubmit={handleMedicationSubmit}
        initialValues={medicationInitialValues}
        mutators={arrayMutators}
        render={editModalRender}
      />
    </>
  );
};

export default MedicationList;
