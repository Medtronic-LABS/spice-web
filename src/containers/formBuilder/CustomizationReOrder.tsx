import { useMemo, useRef } from 'react';
import arrayMutators from 'final-form-arrays';
import { Field, Form } from 'react-final-form';
import { FieldArray } from 'react-final-form-arrays';
import { FormApi } from 'final-form';

import ReorderContainer from '../../components/reorder/ReorderContainer';
import ReorderItem from '../../components/reorder/ReorderItem';
import ModalViewer from '../../components/modal/ModalViewer';
import { composeValidators, convertToCaptilize, required } from '../../utils/validation';
import { IViewType } from './views/view';
import APPCONSTANTS from '../../constants/appConstants';

import styles from './FormBuilder.module.scss';

type IOrderViewType = IViewType & { orderId: number };

interface IFormMeta {
  [key: string]: IViewType;
}

interface ICustomizationReOrderProps {
  selectedFields: IViewType[];
  collapsedGroup: { [key in keyof typeof APPCONSTANTS.GROUP_ORDER]: boolean };
  groupedFields: { [groupName: string]: IOrderViewType[] };
  formMeta: IFormMeta;
  onCancel: () => void;
  onSubmit: (screeningFormObject: { [k: string]: IViewType }) => void;
}

const CustomizationReOrder = ({
  selectedFields,
  collapsedGroup,
  groupedFields,
  formMeta,
  onCancel,
  onSubmit
}: ICustomizationReOrderProps) => {
  const formRef = useRef<FormApi<any>>();
  const formName = 'field_reorder';
  const initialValue = useMemo<Array<Partial<IViewType>>>(
    // memoizing the initial value to prevent infinite render cycles
    () => selectedFields || [],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [selectedFields]
  );
  const idRefs = useRef<string[]>(
    (() => {
      return initialValue.map((item, i) => item.id as string);
    })()
  );
  const orderRef = useRef<{ [k: string]: number }>({});
  const onReorder = (order: { [itemId: string]: number }) => {
    orderRef.current = { ...order };
    idRefs.current.forEach((itemId: string, i: number) => {
      formRef.current?.change(`${formName}[${i}].display_order` as keyof IViewType, String(order[itemId] ?? ''));
    });
  };

  const checkDuplication = (value: any, values: any, i: number) => {
    let duplicateIndex: number | undefined;
    if (
      values[formName]?.find((res: any, index: number) => {
        if (res?.name === value && i !== index) {
          duplicateIndex = index;
          return true;
        }
        return false;
      })
    ) {
      return `duplicate_${duplicateIndex}_${i}`;
    }
    return;
  };

  const reorderSubmit = () => {
    let sortName: string = '';
    let sortObj: IViewType[] = [];
    const sortCard: IViewType[] = [];
    const remainingObj: IViewType[] = [];
    const sortOrder = orderRef.current;
    for (const [key, value] of Object.entries(groupedFields)) {
      if (collapsedGroup[key as keyof typeof collapsedGroup]) {
        sortName = key;
        sortObj = value
          .map((item) => {
            item.orderId = sortOrder[item.id];
            return item;
          })
          .sort((a, b) => a.orderId - b.orderId);
      }
    }
    for (const [, value] of Object.entries(formMeta)) {
      if (value.viewType === 'CardView') {
        sortCard.push(value);
      } else if (value.id !== sortName) {
        remainingObj.push(value);
      }
    }
    const screeningFormObject: { [k: string]: IViewType } = {};
    ([...sortCard, ...sortObj, ...remainingObj] || []).forEach((view) => (screeningFormObject[view.id] = view));
    onSubmit(screeningFormObject);
  };

  return (
    <ModalViewer show={true} title={`Edit field order`} handleCancel={onCancel}>
      <Form
        onSubmit={reorderSubmit}
        mutators={{
          ...arrayMutators
        }}
        initialValues={{ is_active: true }}
        render={({ handleSubmit, form }: any) => {
          formRef.current = form;
          return (
            <form onSubmit={handleSubmit}>
              <div className={`modal-body ${styles.scroll}`}>
                <FieldArray name={formName} initialValue={initialValue}>
                  {({ fields }) => {
                    return (
                      <ReorderContainer onReorder={onReorder}>
                        {fields.map((name, index) => {
                          if (!idRefs.current[index]) {
                            idRefs.current[index] = fields.value[index].id as string;
                          }
                          return (
                            <ReorderItem
                              initOrder={index}
                              itemId={idRefs.current[index].toString()}
                              key={idRefs.current[index].toString()}
                              removeBorderClass='removeBorder'
                            >
                              <div className='position-relative'>
                                <Field
                                  name={`${name}.name`}
                                  type='text'
                                  validate={composeValidators(required, (value: string, values: any) =>
                                    checkDuplication(value, values, index)
                                  )}
                                  format={convertToCaptilize}
                                  parse={convertToCaptilize}
                                  render={({ input, meta }) => {
                                    return (
                                      <div className={`${styles.customizationFont}`}>{fields.value[index].title}</div>
                                    );
                                  }}
                                />
                                <Field name={`${name}.display_order`} initialValue={index + 1} render={() => null} />
                              </div>
                            </ReorderItem>
                          );
                        })}
                      </ReorderContainer>
                    );
                  }}
                </FieldArray>
              </div>
              <div className='modal-footer py-dot75 px-1dot25'>
                <button type='button' className='btn secondary-btn me-dot625 px-1dot125 ms-auto' onClick={onCancel}>
                  Cancel
                </button>
                <button onClick={reorderSubmit} className='btn primary-btn px-1dot75'>
                  Confirm
                </button>
              </div>
            </form>
          );
        }}
      />
    </ModalViewer>
  );
};

export default CustomizationReOrder;
