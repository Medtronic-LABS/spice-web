import React, { Fragment, useMemo, useRef, useState } from 'react';

import styles from './FormBuilder.module.scss';
import DetailCard from '../../components/detailCard/DetailCard';
import SelectInput, { ISelectOption } from '../../components/formFields/SelectInput';
import { creatableViews, familyTypes, fieldMeta, getEmptyField, renderField } from './config';
import { CustomizableFieldsKey } from './views/view';
import screeningFormData from './screeningForm';

const getJson = (fields: any) => {
  const result: any = [];
  fields.forEach(({ getJSON, children }: any) => {
    result.push(getJSON());
    if (children?.length) {
      result.push(...getJson(children));
    }
  });
  return result;
};

const groupOrder = {
  bioDataParticipants: 1,
  biometricsParticipants: 2,
  glucoseParticipants: 3,
  healthParticipants: 4,
  pressureParticipants: 5
};

const groupByKey = (array: any, key: any) => {
  return array.reduce((hash: any, obj: any) => {
    if (obj[key] === undefined) {
      return hash;
    }
    const keyName = typeof obj[key] === 'object' ? obj[key].value : obj[key];
    return Object.assign(hash, { [keyName]: (hash[obj[key]] || []).concat({ ...obj }) });
  }, {});
};

const ScreeningFormSettings = () => {
  const screeningForm = useRef(screeningFormData);
  const [json, setJson] = useState(JSON.stringify(getJson(screeningFormData), null, 4));
  const [activeFieldId, seActiveFieldId] = useState<string | number>('');
  // When any title/family of a field is changed, component should be forced to rerender to reflect that in sidemenu
  // Below state is changed using rerenderTrigger function, to trigger force rerender
  const [, rerenderTrigger] = useState(false);
  const selected = useMemo(() => screeningForm.current.find((temp) => temp.id === activeFieldId), [activeFieldId]);

  const [isNewFieldActive, setIsNewFieldActive] = useState(false);
  const [newFieldIndex, setNewFieldIndex] = useState<Array<{ index: number; isCreated: boolean }>>([]);

  const addNewField = () =>
    setNewFieldIndex([
      ...newFieldIndex,
      { index: (newFieldIndex[newFieldIndex.length - 1]?.index || 0) + 1, isCreated: false }
    ]);

  const handleFamilySelect = (family: ISelectOption) => {
    const nextField = getEmptyField(family.value);
    nextField.title = `New Field ${activeFieldId}`;
    screeningForm.current = [...screeningForm.current, nextField as any];
    setNewFieldIndex(
      newFieldIndex.map((newField) => (newField.index !== activeFieldId ? newField : { ...newField, isCreated: true }))
    );
    setIsNewFieldActive(false);
    seActiveFieldId(nextField.id);
  };

  const groupedFields = groupByKey(screeningForm.current, 'family');

  return (
    <>
      <div className='container-fluid px-0 w-100'>
        <div className='row flex-nowrap'>
          <div className='col-auto'>
            <div
              className={`mt-0 d-block bg-white lh-1dot375 py-dot625 ps-1 pe-1dot25 \
              mb-dot25 pointer ${styles.menuItem} ${styles.addNew}`}
              onClick={addNewField}
            >
              + Add New Field
            </div>
            <div className={`${styles.sideMenu} py-dot25`}>
              {newFieldIndex
                .filter(({ isCreated }) => !isCreated)
                .map(({ index }) => (
                  <div
                    key={`newField${index}`}
                    className={`d-block lh-1dot375 py-dot625 ps-1 pe-1dot25 my-dot25 pointer ${styles.menuItem} ${
                      isNewFieldActive && index === activeFieldId ? styles.selected : ''
                    } ${isNewFieldActive && index === activeFieldId ? 'no-pointer-events' : ''}`}
                    onClick={() => {
                      seActiveFieldId(index);
                      setIsNewFieldActive(true);
                    }}
                  >
                    New Field {index}
                  </div>
                ))}
              {Object.keys(groupedFields)
                .sort(
                  (a: string, b: string) =>
                    (groupOrder[a as keyof typeof groupOrder] || 0) - (groupOrder[b as keyof typeof groupOrder] || 0)
                )
                .map((currentField: string, index: number) => {
                  return (
                    <div key={`${currentField}_${index}`}>
                      {currentField ? (
                        <div className={`primary-title text-underline fw-bold text-center pt-dot5`}>
                          {
                            familyTypes.filter((family: { value: string }) => currentField === family?.value)?.[0]
                              ?.label
                          }
                        </div>
                      ) : null}
                      {groupedFields[currentField].map(({ title, id }: any, i: number) => {
                        const isActive = activeFieldId === id;
                        return (
                          <div
                            key={id}
                            title={title}
                            className={`d-block lh-1dot375 py-dot625 ps-1 pe-1dot25 my-dot25 pointer ${
                              styles.menuItem
                            } ${isActive ? styles.selected : ''} ${isActive ? 'no-pointer-events' : ''}`}
                            onClick={() => {
                              seActiveFieldId(id);
                              setIsNewFieldActive(false);
                            }}
                          >
                            {title || <span className={`${isActive ? '' : 'subtle-color'}`}>Unnamed field</span>}
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
            </div>
          </div>
          <div className={`col flex-grow-1 ${styles.body}`}>
            <DetailCard header='Field configuration' className='w-100 h-100' bodyClassName='overflow-auto'>
              <div className='px-2 py-1' key={selected?.id}>
                {!isNewFieldActive &&
                  !!selected &&
                  (Object.keys(selected.customizableFields) as CustomizableFieldsKey[])
                    .sort((fieldA, fieldB) => (fieldMeta[fieldA]?.order || 0) - (fieldMeta[fieldB]?.order || 0))
                    .map((currField) =>
                      (selected as any)?.[currField] || (selected?.customizableFields as any)?.[currField] ? (
                        <div className='row align-items-center' key={currField}>
                          <div
                            className={`col-3 d-flex align-items-center justify-content-between ${
                              fieldMeta[currField]?.type !== 'boolean' && fieldMeta[currField]?.type !== 'keyval'
                                ? 'pb-1dot5'
                                : ''
                            }`}
                          >
                            {fieldMeta[currField]?.label || (currField as string)}{' '}
                            <div className='float-right d-inline-block'>:</div>
                          </div>
                          <div className='col-6'>
                            {renderField(currField, selected, false, () => rerenderTrigger((prev) => !prev))}
                          </div>
                        </div>
                      ) : null
                    )}
                {isNewFieldActive && (
                  <SelectInput
                    input={{
                      onChange: handleFamilySelect
                    }}
                    label='Please select a view type'
                    options={creatableViews}
                    valueKey='label'
                    labelKey='label'
                  />
                )}
              </div>
            </DetailCard>
          </div>
        </div>
        <div className='mt-1 d-flex'>
          <button
            className='btn primary-btn ms-auto'
            onClick={() => setJson(JSON.stringify(getJson(screeningForm.current), null, 4))}
          >
            Update JSON
          </button>
        </div>
        <div className='mt-1 bg-black p-2'>
          <code>
            <pre>{json}</pre>
          </code>
        </div>
      </div>
    </>
  );
};

export default ScreeningFormSettings;
