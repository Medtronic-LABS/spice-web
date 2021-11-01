import React from 'react';
import CustomTable from '../../components/customtable/CustomTable';
import DetailCard from '../../components/detailCard/DetailCard';

// To remove on API integration
const medicationList = [
  {
    name: 'Albert Flores',
    classification: 'Thiazide diuretic',
    brand_name: 'Bendroflumethiazide',
    dosage_form: 'Injection / Injectable Solution'
  },
  {
    name: 'Albert Flores',
    classification: 'Thiazide diuretic',
    brand_name: 'Bendroflumethiazide',
    dosage_form: 'Injection / Injectable Solution'
  },
  {
    name: 'Albert Flores',
    classification: 'Thiazide diuretic',
    brand_name: 'Bendroflumethiazide',
    dosage_form: 'Injection / Injectable Solution'
  },
  {
    name: 'Albert Flores',
    classification: 'Thiazide diuretic',
    brand_name: 'Bendroflumethiazide',
    dosage_form: 'Injection / Injectable Solution'
  },
  {
    name: 'Albert Flores',
    classification: 'Thiazide diuretic',
    brand_name: 'Bendroflumethiazide',
    dosage_form: 'Injection / Injectable Solution'
  },
  {
    name: 'Albert Flores',
    classification: 'Thiazide diuretic',
    brand_name: 'Bendroflumethiazide',
    dosage_form: 'Injection / Injectable Solution'
  },
  {
    name: 'Albert Flores',
    classification: 'Thiazide diuretic',
    brand_name: 'Bendroflumethiazide',
    dosage_form: 'Injection / Injectable Solution'
  },
  {
    name: 'Albert Flores',
    classification: 'Thiazide diuretic',
    brand_name: 'Bendroflumethiazide',
    dosage_form: 'Injection / Injectable Solution'
  },
  {
    name: 'Albert Flores',
    classification: 'Thiazide diuretic',
    brand_name: 'Bendroflumethiazide',
    dosage_form: 'Injection / Injectable Solution'
  },
  {
    name: 'Albert Flores',
    classification: 'Thiazide diuretic',
    brand_name: 'Bendroflumethiazide',
    dosage_form: 'Injection / Injectable Solution'
  }
];

const colDef = [
  { id: 1, name: 'name', label: 'Name', width: '125px' },
  {
    id: 2,
    name: 'classification',
    label: 'Classification',
    width: '180px'
  },
  {
    id: 3,
    name: 'brand_name',
    label: 'Brand Name',
    width: '120px'
  },
  {
    id: 4,
    name: 'dosage_form',
    label: 'Dosage Form',
    width: '150px'
  }
];

/**
 * Shows the medication list
 * Provides search feature in medication
 * Provides edit feature for medication list
 * @returns {React.ReactElement}
 */
const MedicationList = (): React.ReactElement => {
  const handleSearch = (search: string) => {
    // TO-DO: Implement search functionality
  };

  const handleAddmedication = () => {};

  return (
    <div className='col-lg-10'>
      <div className='mt-0'>
        <DetailCard
          buttonLabel='Add Medication'
          header='Medication List'
          isSearch={true}
          onSearch={handleSearch}
          onButtonClick={handleAddmedication}
        >
          <CustomTable
            rowData={medicationList}
            columnsDef={colDef}
            isEdit={true}
            isDelete={true}
          />
        </DetailCard>
      </div>
    </div>
  );
};

export default MedicationList;
