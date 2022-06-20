import { useMemo, useRef } from 'react';
import { IViewType } from './views/view';
import { ReorderModel } from './reorderModel';

type IOrderViewType = IViewType & { orderId: number };

interface IFormMeta {
  [key: string]: IViewType;
}

interface ICustomizationReOrderProps {
  selectedFields: IViewType[];
  collapsedGroup: { [key: string]: boolean };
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
  const formName = 'field_reorder';
  const initialValue = useMemo<Array<Partial<IViewType>>>(
    // memoizing the initial value to prevent infinite render cycles
    () => selectedFields.filter((x) => x.viewType !== 'CardView') || [],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [selectedFields]
  );
  const orderRef = useRef<{ [k: string]: number }>({});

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
          .sort((a, b) => a.orderId - b.orderId)
          .filter((x) => x.viewType !== 'CardView');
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
    <ReorderModel
      onSubmit={reorderSubmit}
      reorderTitle='Edit Field order'
      onCancel={onCancel}
      initialValue={initialValue}
      orderRef={orderRef}
      formName={formName}
    />
  );
};

export default CustomizationReOrder;
