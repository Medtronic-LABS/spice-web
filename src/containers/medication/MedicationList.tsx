import React, { useCallback, useEffect, useState } from 'react';
import CustomTable from '../../components/customtable/CustomTable';
import DetailCard from '../../components/detailCard/DetailCard';
import { useDispatch, useSelector } from 'react-redux';
import { deleteMedication, fetchMedicationListReq, updateMedication } from '../../store/medication/actions';
import APPCONSTANTS from '../../constants/appConstants';
import toastCenter, { getErrorToastArgs } from '../../utils/toastCenter';
import { IMedicationList } from '../../store/medication/types';
import {
  getMedicationListCountSelector,
  getMedicationListSelector,
  getMedicationLoadingSelector
} from '../../store/medication/selectors';
import { useHistory, useParams } from 'react-router';
import { PROTECTED_ROUTES } from '../../constants/route';
import Loader from '../../components/loader/Loader';
import ModalForm from '../../components/modal/ModalForm';
import MedicationForm, { IMedicationDataFormValues } from './MedicationForm';
import arrayMutators from 'final-form-arrays';

/**
 * Shows the medication list
 * Provides search feature in medication
 * Provides edit feature for medication list
 * @returns {React.ReactElement}
 */
const MedicationList = (): React.ReactElement => {
  const [page, setPage] = useState(APPCONSTANTS.INITIAL_PAGE);
  const [rowsPerPage, setRowsPerPage] = useState(APPCONSTANTS.ROWS_PER_PAGE_OF_TABLE);
  const [searchTerm, setSearchTerm] = useState('');

  const [isOpenMedicationModal, setOpenMedicationModal] = useState(false);
  const [medicationInitialValues, setMedicationInitialValues] = useState({});

  const dispatch = useDispatch();
  const medicationList = useSelector(getMedicationListSelector);
  const loading = useSelector(getMedicationLoadingSelector);
  const listCount = useSelector(getMedicationListCountSelector);

  const { regionId, tenantId }: { regionId: string; tenantId: string } = useParams();
  const history = useHistory();

  /**
   * Handler for add medication button click.
   */
  const handleAddMedication = () => {
    const url = PROTECTED_ROUTES.createMedication;
    const createMedicationURL = url.replace(':regionId', regionId).replace(':tenantId', tenantId);
    history.push(createMedicationURL);
  };

  const handleMedicationDelete = (values: { data: IMedicationList; index: number }) => {
    dispatch(
      deleteMedication({
        data: { _id: values?.data?._id, tenant_id: tenantId },
        successCb: () => {
          toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.MEDICATION_DELETE_SUCCESS);
          fetchList(page, rowsPerPage, searchTerm);
        },
        failureCb: (e) =>
          toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.OOPS, APPCONSTANTS.MEDICATION_DELETE_FAIL))
      })
    );
  };

  const openEditModal = (value: any) => {
    setOpenMedicationModal(true);
    const editValue = {
      ...value,
      name: value?.medication_name,
      brand: { brand: { _id: value.brand, name: value.brand_name } },
      classification: { classification: { _id: value.classification, name: value.classification_name } },
      dosage_form: { _id: value.dosage_form, name: value.dosage_form_name },
      dosage_unit: { _id: value.dosage_unit, unit: value.dosage_unit_name }
    };
    setMedicationInitialValues(editValue);
  };

  /**
   * Handler for edit medication form cancel.
   */
  const handleEditCancelClick = () => {
    setOpenMedicationModal(false);
    setMedicationInitialValues({});
  };

  /**
   * Handler for edit medication form submit.
   * @param medication
   */
  const handleMedicationEditSubmit = ({ medication }: { medication: IMedicationDataFormValues[] }) => {
    const data = JSON.parse(JSON.stringify(medication[0]));
    const postData = {
      country: data?.country,
      classification: data?.classification.classification._id,
      classification_name: data?.classification.classification.name,
      brand: data?.brand.brand._id,
      brand_name: data?.brand.brand.name,
      dosage_form: data?.dosage_form._id,
      dosage_form_name: data?.dosage_form.name,
      dosage_unit: data?.dosage_unit._id,
      dosage_unit_name: data?.dosage_unit.unit,
      medication_name: data?.name,
      _id: data?._id,
      tenant_id: tenantId
    };

    dispatch(
      updateMedication({
        data: postData,
        successCb: () => {
          toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.MEDICATION_UPDATE_SUCCESS);
          fetchList(APPCONSTANTS.INITIAL_PAGE, rowsPerPage, searchTerm);
          handleEditCancelClick();
        },
        failureCb: (e) =>
          toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.OOPS, APPCONSTANTS.MEDICATION_UPDATE_FAIL))
      })
    );
  };

  /**
   * to load medication data.
   * @param medication
   */
  const fetchList = useCallback(
    (pageNo: number, rowPerPage: number, searchString: string = searchTerm) => {
      dispatch(
        fetchMedicationListReq({
          skip: (pageNo - APPCONSTANTS.INITIAL_PAGE) * rowPerPage,
          limit: rowPerPage,
          search: searchString,
          payload: {
            tenantId,
            countryId: regionId
          },
          failureCb: (e) =>
            toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.OOPS, APPCONSTANTS.MEDICATION_FETCH_ERROR))
        })
      );
    },
    [dispatch, tenantId, regionId, searchTerm]
  );

  const handleSearch = useCallback((search: string) => {
    setPage(APPCONSTANTS.INITIAL_PAGE);
    setSearchTerm(search);
  }, []);

  const handlePageChange = (pageNo: number, rowPerPage: number = APPCONSTANTS.ROWS_PER_PAGE_OF_TABLE) => {
    setPage(pageNo);
    setRowsPerPage(rowPerPage);
  };

  useEffect(() => {
    fetchList(page, rowsPerPage);
  }, [dispatch, fetchList, page, regionId, rowsPerPage]);

  const editModalRender = (form: any) => {
    return <MedicationForm form={form} initialEditValue={medicationInitialValues} disableOptions={true} />;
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
                { id: 1, name: 'medication_name', label: 'Name', width: '125px' },
                {
                  id: 2,
                  name: 'classification_name',
                  label: 'Classification',
                  width: '150px'
                },
                {
                  id: 3,
                  name: 'brand_name',
                  label: 'Brand Name',
                  width: '150px'
                },
                {
                  id: 4,
                  name: 'dosage_form_name',
                  label: 'Dosage Form',
                  width: '150px'
                },
                {
                  id: 5,
                  name: 'dosage_unit_name',
                  label: 'Dosage Unit',
                  width: '150px'
                }
              ]}
              isEdit={true}
              isDelete={true}
              onRowEdit={openEditModal}
              page={page}
              rowsPerPage={rowsPerPage}
              count={listCount}
              onDeleteClick={handleMedicationDelete}
              handlePageChange={handlePageChange}
              confirmationTitle={APPCONSTANTS.MEDICATION_DELETE_CONFIRMATION}
              deleteTitle={APPCONSTANTS.MEDICATION_DELETE_TITLE}
            />
          </DetailCard>
        </div>
      </div>
      <ModalForm
        show={isOpenMedicationModal}
        title={`Edit Medication Details`}
        cancelText='Cancel'
        submitText='Submit'
        handleCancel={handleEditCancelClick}
        handleFormSubmit={handleMedicationEditSubmit}
        initialValues={medicationInitialValues}
        mutators={arrayMutators}
        render={editModalRender}
      />
    </>
  );
};

export default MedicationList;
