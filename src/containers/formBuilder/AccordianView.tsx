import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { creatableViews, fieldMeta, getEmptyField, renderField, unitMeasurementFields } from './config/config';
import { CustomizableFieldsKey, IFieldViews, IViewType } from './views/view';
import { views } from './dynamicJSONformatter';
import Accordian from '../../components/accordian/Accordian';
import BinIcon from '../../assets/images/bin.svg';
import plusIcon from '../../assets/images/plus.svg';
import editIcon from '../../assets/images/edit.svg';
import CustomizationReOrder from './CustomizationReOrder';
import CardView from './views/cardView';
import { ReorderModel } from './reorderModel';

import styles from './FormBuilder.module.scss';

type IOrderViewType = IViewType & { orderId: number };

interface IFormMeta {
  [key: string]: IViewType;
}

interface IModalState {
  data: IViewType[] | [];
  isOpen: boolean;
}

const groupViewsByFamily = (obj: IFormMeta) => {
  const res: { [groupName: string]: IOrderViewType[] } = {};
  Object.values(obj).forEach((view) => {
    if ((view as any).family) {
      if (!res[(view as any).family]) {
        res[(view as any).family] = [];
      }
      const value: Partial<IOrderViewType> = view;
      value.orderId = res[(view as any).family].length;
      res[(view as any).family].push(value as IOrderViewType);
    } else if ((view as any).viewType === 'CardView' && !(view as any).family) {
      const newObj: any = new views['CardView' as keyof typeof views](view as any);
      newObj.isNew = true;
      res[newObj.id] = [];
      delete newObj.title;
      res[newObj.id].push(newObj as IOrderViewType);
    }
  });
  return res;
};

interface IAccordinaViewProps {
  initialState?: IViewType[];
  groupOrder: { [key: string]: number };
  allowedFields: Array<{ key: string; label: string; type: string }>;
  onSubmit: (data: any) => void;
  onCancel: () => void;
  setGroupOrder: React.Dispatch<React.SetStateAction<{ [key: string]: number } | undefined>>;
  clickedFamilyOrder: boolean;
  setClickedFamilyOrder: React.Dispatch<React.SetStateAction<boolean>>;
}

export interface IFormValues {
  jsonForm: IViewType[];
}

interface IErrorCollector {
  isValid: boolean;
  family: string;
  id: string | number;
  field: string;
  subField?: string;
}

const AccordianView = ({
  initialState,
  allowedFields,
  onSubmit,
  onCancel,
  groupOrder,
  setGroupOrder,
  clickedFamilyOrder,
  setClickedFamilyOrder
}: IAccordinaViewProps) => {
  const [formMeta, setFormMeta] = useState(
    (() => {
      const screeningFormObject: { [k: string]: IViewType } = {};
      (initialState || []).forEach((view) => (screeningFormObject[view.id] = view));
      return screeningFormObject;
    })()
  );
  const groupByFamily = useCallback((obj: any) => {
    const res: CardView[] = [];
    Object.values(obj).forEach((view) => {
      if ((view as any).viewType === 'CardView' && (view as any).familyOrder !== (null || undefined)) {
        if (!res[(view as any).id]) {
          res[(view as any).familyOrder] = {} as CardView;
        }
        res[(view as any).familyOrder] = view as CardView;
      }
    });
    return res;
  }, []);
  const [errorCollector, setErrorCollector] = useState<{ [key: string]: IErrorCollector }>({});
  const groupedFields = useMemo(() => groupViewsByFamily(formMeta), [formMeta]);
  const groupedFamily = useMemo(() => groupByFamily(formMeta), [formMeta, groupByFamily]);
  const [editGroupedFieldsOrder, setEditGroupedFieldsOrder] = useState<IModalState>({
    isOpen: false,
    data: []
  });
  const [editFamilyOrder, setEditFamilyOrder] = useState<IModalState>({
    isOpen: false,
    data: []
  });

  useEffect(() => {
    const screeningFormObject: { [k: string]: IViewType } = {};
    (initialState || []).forEach((view) => (screeningFormObject[view.id] = view));
    setFormMeta(screeningFormObject);
  }, [initialState]);
  const presentableJson = useMemo(
    () =>
      JSON.stringify(
        Object.values(formMeta)
          .sort(
            (a, b) =>
              groupOrder[((a as any).family || a.id) as keyof typeof groupOrder] -
              groupOrder[((b as any).family || b.id) as keyof typeof groupOrder]
          )
          .map((view) => view.getJSON()),
        null,
        4
      ),
    [formMeta, groupOrder]
  );

  const unAddedFields = useMemo(
    () => [...allowedFields].sort((a, b) => (a.label > b.label ? 1 : -1)).filter(({ key }) => !formMeta[key]),
    [allowedFields, formMeta]
  );

  const accordianRef = useRef<any>([]);
  const rowRef = useRef<any>([]);
  const foundError = Object.values(errorCollector).find((row) => !row.isValid);

  const collapsedGroupCalculation = (keys: string[]) => {
    const res: { [k: string]: boolean } = {};
    keys.forEach((key: string) => {
      res[key] = false;
    });
    return res as { [key: string]: boolean };
  };

  const [collapsedGroup, setCollapsedGroup] = useState<{ [key: string]: boolean }>(
    collapsedGroupCalculation(Object.keys(groupOrder))
  );

  useEffect(() => {
    setCollapsedGroup(collapsedGroupCalculation(Object.keys(groupOrder)));
  }, [groupOrder]);

  const onToggle = (key: keyof typeof collapsedGroup) => {
    const prev = { ...collapsedGroup };
    Object.keys(prev).forEach((currKey: string) => {
      if (foundError?.id) {
        prev[currKey as keyof typeof prev] = currKey === foundError.family ? true : false;
      } else {
        prev[currKey as keyof typeof prev] = currKey === key ? !prev[currKey] : false;
      }
    });
    setCollapsedGroup(prev);
    setTimeout(() => {
      const allowedRef = !!foundError?.id
        ? rowRef.current[`${foundError.family}_${foundError.id}`]
        : accordianRef?.current[key];
      allowedRef.scrollIntoView({ behavior: 'smooth' });
    }, 0);
  };

  const handleSubmit = () => {
    if (canSubmit) {
      onSubmit(presentableJson);
    } else {
      if (!!foundError?.id) {
        const prev = { ...collapsedGroup };
        Object.keys(prev).forEach((currKey: string) => {
          prev[currKey as keyof typeof prev] = currKey === foundError.family ? true : false;
        });
        setCollapsedGroup(prev);
        rowRef.current[
          `${foundError.family}_${foundError.id}${foundError.subField ? '_' + foundError.subField : ''}`
        ].scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  const handleDelete = (family: string, view: IViewType) => {
    const nxtFormMeta = { ...formMeta };
    setErrorCollector((prev) => {
      const previousValue = { ...prev };
      Object.keys(previousValue).forEach((value) => {
        if (value.includes(`${family}.${view.id}`)) {
          delete previousValue[value];
        }
      });
      return { ...previousValue };
    });
    delete nxtFormMeta[view.id];
    setFormMeta(nxtFormMeta);
  };

  const addNewField = (family: string, view: string) => {
    const element = document.getElementById('dropdownMenu');
    element?.classList.remove('show');
    const dropdownelement = document.getElementById('newfieldoptions');
    dropdownelement?.classList.remove('show');
    const nxtView: IFieldViews = getEmptyField(view) as IFieldViews;
    nxtView.family = family;
    nxtView.isNotDefault = true;
    nxtView.isNew = true;
    setErrorCollector((prev) => ({
      ...prev,
      [`${family}.${nxtView.id}.fieldName`]: {
        isValid: false,
        family,
        id: nxtView.id,
        field: 'fieldName'
      }
    }));
    setFormMeta(() => ({ ...formMeta, [nxtView.id]: nxtView }));
    setTimeout(() => {
      accordianRef?.current[family].scrollIntoView({ behavior: 'smooth', block: 'end' });
    }, 0);
  };
  const editOrderModal = (groupedView: any) => {
    setEditGroupedFieldsOrder({
      isOpen: true,
      data: [...groupedView]
    });
  };
  const closeGroupedFieldsOrder = () => {
    setEditGroupedFieldsOrder({
      isOpen: false,
      data: []
    });
  };

  const reorderSubmit = (screeningFormObject: { [k: string]: IViewType }) => {
    setFormMeta(screeningFormObject);
    setEditGroupedFieldsOrder({
      isOpen: false,
      data: []
    });
  };

  const orderRef = useRef<{ [k: string]: number }>({});

  useEffect(() => {
    if (clickedFamilyOrder) {
      setEditFamilyOrder({
        isOpen: true,
        data: [...groupedFamily]
      });
    }
  }, [clickedFamilyOrder, groupedFamily]);

  const reorderFamilySubmit = () => {
    const sortCard: IViewType[] = [];
    const remainingObj: IViewType[] = [];
    let isOrderChanged = null;
    for (const [key] of Object.entries(groupOrder)) {
      if (groupOrder[key] === orderRef.current[key]) {
        isOrderChanged = false;
      } else {
        isOrderChanged = true;
        break;
      }
    }
    if (Object.keys(orderRef.current).length && isOrderChanged) {
      const sortOrder = orderRef.current;
      setGroupOrder(sortOrder as any);
      for (const [, value] of Object.entries(formMeta)) {
        if (value.viewType === 'CardView') {
          (value as CardView).familyOrder = sortOrder[value.id];
          sortCard.push(value);
        } else {
          remainingObj.push(value);
        }
      }
      const screeningFormObject: { [k: string]: IViewType } = {};
      ([...sortCard, ...remainingObj] || []).forEach((view) => (screeningFormObject[view.id] = view));
      setFormMeta(screeningFormObject);
    }
    onCancelFamilyOrder();
  };

  const onCancelFamilyOrder = () => {
    orderRef.current = {};
    setEditFamilyOrder({
      isOpen: false,
      data: []
    });
    setClickedFamilyOrder(false);
  };

  const targetIds = useMemo(
    () =>
      [...(Object.values(formMeta) || [])]
        .filter(
          (obj: any) =>
            (!obj.isNeededDefault ||
              (obj.isNeededDefault && obj.visibility && obj.visibility === 'gone') ||
              (obj.isNeededDefault && obj.isEnabled === false)) &&
            !!obj.family
        )
        .map(({ id }) => ({
          key: id,
          label: id
            .split('_')
            .map((str) => str.charAt(0).toUpperCase() + str.slice(1))
            .join(' ')
        }))
        .sort((a, b) => (a.label > b.label ? 1 : -1)),
    [formMeta]
  );

  const canSubmit = Object.values(errorCollector).every((value: any) => value?.isValid);

  return (
    <div className={`${styles.formBuilderViewTwo} container-fluid px-0 w-100`}>
      <div className='row gy-1'>
        {Object.keys(groupedFields)
          .sort(
            (a: string, b: string) =>
              (groupOrder[a as keyof typeof groupOrder] || 0) - (groupOrder[b as keyof typeof groupOrder] || 0)
          )
          .map((groupName) => {
            const groupedViews: IViewType[] = groupedFields[groupName] || [];
            const headerView = formMeta[groupName];
            return (
              <div
                className={`${styles.viewContent}col-12`}
                key={groupName}
                ref={(ref) => (accordianRef.current[groupName] = ref)}
              >
                <Accordian
                  collapsed={collapsedGroup[groupName as keyof typeof collapsedGroup]}
                  onToggle={() => onToggle(groupName as keyof typeof collapsedGroup)}
                  header={
                    <div className='row g-0 w-100'>
                      <div className='col-lg-8 col-7'>{headerView?.title}</div>
                      {collapsedGroup[groupName as keyof typeof collapsedGroup] && (
                        <div className='col-lg-4 col-5 d-flex justify-content-end'>
                          <div className=' dropdown me-1 d-flex' onClick={(e) => e.stopPropagation()}>
                            <button
                              className='btn btn-secondary dropdown-toggle primary-btn ms-1'
                              type='button'
                              id='edit-field-order'
                              data-bs-toggle='dropdown'
                              aria-expanded='false'
                              disabled={groupedViews.length < 3}
                              onClick={() => editOrderModal(groupedViews)}
                            >
                              <img
                                className={`me-0dot5 ${styles.editBtnImg}`}
                                width='14'
                                height='14'
                                src={editIcon}
                                alt='edit-icon'
                              />
                              Edit Order
                            </button>
                            <button
                              className='btn btn-secondary dropdown-toggle primary-btn ms-1'
                              type='button'
                              id='newfieldoptions'
                              data-bs-toggle='dropdown'
                              aria-expanded='false'
                            >
                              <img className='me-0dot5' width='14' height='14' src={plusIcon} alt='plus-icon' />
                              Add New Field
                            </button>
                            <ul className='dropdown-menu' aria-labelledby='newfieldoptions' id='dropdownMenu'>
                              {[...creatableViews]
                                .sort((a, b) => (a.label > b.label ? 1 : -1))
                                .map((view, index) => {
                                  return (
                                    <li key={index}>
                                      <button
                                        className='dropdown-item'
                                        type='button'
                                        onClick={(e) => {
                                          e.preventDefault();
                                          addNewField(groupName, view.value);
                                        }}
                                      >
                                        {view.label}
                                      </button>
                                    </li>
                                  );
                                })}
                            </ul>
                          </div>
                        </div>
                      )}
                    </div>
                  }
                  body={
                    <div className='row'>
                      {groupedViews.map((view, i) => {
                        return view.viewType !== 'CardView' ? (
                          <Fragment key={view.id}>
                            <div
                              key={`${groupName}_${view.id}` || i}
                              className={`col-12 py-1 position-relative bg-light rounded ps-2 pe-2`}
                              ref={(ref) => {
                                rowRef.current[`${groupName}_${view.id}`] = ref;
                              }}
                            >
                              <div className='row align-items-stretch'>
                                {(Object.keys(view.customizableFields) as CustomizableFieldsKey[])
                                  .sort(
                                    (fieldA, fieldB) =>
                                      (fieldMeta[fieldA]?.order || 0) - (fieldMeta[fieldB]?.order || 0)
                                  )
                                  .filter((fieldName) => {
                                    if (fieldName === 'unitMeasurement' && view.viewType === 'EditText') {
                                      return unitMeasurementFields.includes(view.id);
                                    }
                                    if ((view as any).inputType === -1 && ((view as IFieldViews).isNew as boolean)) {
                                      return (
                                        (view[fieldName as keyof typeof view] !== undefined &&
                                          view.customizableFields[fieldName as keyof typeof view.customizableFields] !==
                                            false) ||
                                        ['minLength', 'maxLength'].includes(fieldName)
                                      );
                                    } else {
                                      return (
                                        view[fieldName as keyof typeof view] !== undefined ||
                                        view.customizableFields[fieldName as keyof typeof view.customizableFields]
                                      );
                                    }
                                  })
                                  .map((field) => {
                                    let type = fieldMeta[field]?.type;
                                    if (type instanceof Function) {
                                      type = type(view);
                                    }
                                    const typeClass = `${type === 'boolean' ? 'col-sm-4 col-lg-2' : ''}${
                                      field === 'disableFutureDate' || field === 'isNeedAction' ? 'col-4' : ''
                                    } ${type !== 'boolean' && type === 'string[]' ? 'col-12' : 'col-4'} ${
                                      type === 'condition' && 'col-12'
                                    }`;
                                    return (
                                      <div className={typeClass} key={field}>
                                        {renderField(
                                          field,
                                          view,
                                          true,
                                          setErrorCollector,
                                          (id, value) => {
                                            if (value && id && id !== (value.key || value) && formMeta[id]) {
                                              formMeta[id].id = value.key
                                                ? value.key
                                                : value.toLowerCase().replace(/ /g, '_');
                                              delete value.type;
                                              (formMeta as any)[id].fieldName = value;
                                              const newObj: any = new views[
                                                formMeta[id].viewType as keyof typeof views
                                              ]({
                                                ...formMeta[id]
                                              } as any);
                                              newObj.isNew = true;
                                              setFormMeta((prev) => {
                                                delete prev[id];
                                                return {
                                                  ...prev,
                                                  [value.key || value.toLowerCase().replace(/ /g, '_')]: newObj as any
                                                };
                                              });
                                            } else {
                                              setFormMeta({ ...formMeta });
                                            }
                                          },
                                          unAddedFields,
                                          targetIds,
                                          rowRef
                                        )}
                                      </div>
                                    );
                                  })}
                              </div>
                              {((view as IFieldViews).isNotDefault as boolean) && (
                                <div className={`col-12 d-flex justify-content-end mt-1 danger-text lh-1dot25`}>
                                  <div
                                    onClick={() => handleDelete(groupName, view)}
                                    className='pointer d-flex align-items-center'
                                  >
                                    <img className='me-0dot5' title='Delete' src={BinIcon} alt='' />
                                    <span className={`${styles.customizationFont}`}>Delete</span>
                                  </div>
                                </div>
                              )}
                            </div>
                            {groupedViews.length - 1 > i && <div className='col-12 divider m-0dot125' />}
                          </Fragment>
                        ) : (
                          <></>
                        );
                      })}
                    </div>
                  }
                />
              </div>
            );
          })}
      </div>
      <div className='col-12 mt-1dot25 d-flex'>
        <button type='button' className='btn secondary-btn me-0dot625 px-1dot125 ms-auto' onClick={onCancel}>
          Cancel
        </button>
        <button
          disabled={initialState && initialState.length === 0}
          className='btn primary-btn px-1dot75'
          onClick={handleSubmit}
        >
          Submit
        </button>
      </div>
      {/* <div className='mt-1 bg-black p-2'>
        <code>
          <pre style={{ fontSize: '1rem' }}>{presentableJson}</pre>
        </code>
      </div> */}
      {editGroupedFieldsOrder.isOpen && (
        <CustomizationReOrder
          selectedFields={editGroupedFieldsOrder.data}
          collapsedGroup={collapsedGroup}
          groupedFields={groupedFields}
          formMeta={formMeta}
          onCancel={closeGroupedFieldsOrder}
          onSubmit={reorderSubmit}
        />
      )}

      {editFamilyOrder.isOpen && (
        <ReorderModel
          onSubmit={reorderFamilySubmit}
          reorderTitle='Edit Family order'
          onCancel={onCancelFamilyOrder}
          initialValue={editFamilyOrder.data}
          orderRef={orderRef}
          formName={'family_reorder'}
        />
      )}
    </div>
  );
};

export default AccordianView;
