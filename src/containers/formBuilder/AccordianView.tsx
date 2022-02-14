import { Fragment, useMemo, useRef, useState } from 'react';
import { fieldMeta, getEmptyField, renderField } from './config';
import { CustomizableFieldsKey, IFieldViews, IViewType } from './views/view';
import Accordian from '../../components/accordian/Accordian';
import BinIcon from '../../assets/images/bin.svg';

import styles from './FormBuilder.module.scss';
import AddFieldForm from './AddFieldForm';

interface IFormMeta {
  [key: string]: IViewType;
}

const groupViewsByFamily = (obj: IFormMeta) => {
  const res: { [groupName: string]: IViewType[] } = {};
  Object.values(obj).forEach((view) => {
    if ((view as any).family) {
      if (!res[(view as any as any).family]) {
        res[(view as any).family] = [];
      }
      res[(view as any).family].push(view);
    }
  });
  return res;
};

const groupOrder = {
  bioDataParticipants: 1,
  biometricsParticipants: 2,
  glucoseParticipants: 3,
  healthParticipants: 4,
  pressureParticipants: 5
};

interface IAccordinaViewProps {
  initialState?: IViewType[];
  allowedFields: Array<{ key: string; label: string; type: string }>;
  onSubmit: (data: any) => void;
}

const AccordianView = ({ initialState, allowedFields, onSubmit }: IAccordinaViewProps) => {
  const [formMeta, setFormMeta] = useState(
    (() => {
      const screeningFormObject: { [k: string]: IViewType } = {};
      (initialState || []).forEach((view) => (screeningFormObject[view.id] = view));
      return screeningFormObject;
    })()
  );

  const groupedFields = useMemo(() => groupViewsByFamily(formMeta), [formMeta]);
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
    [formMeta]
  );
  const unAddedFields = useMemo(() => allowedFields.filter(({ key }) => !formMeta[key]), [allowedFields, formMeta]);

  const [collapsedGroup, setCollapsedGroup] = useState<{ [key in keyof typeof groupOrder]: boolean }>(
    ((keys) => {
      const res: { [k: string]: boolean } = {};
      keys.forEach((key: string) => {
        res[key] = false;
      });
      return res as { [key in keyof typeof groupOrder]: boolean };
    })(Object.keys(groupOrder))
  );
  const onToggle = (key: keyof typeof collapsedGroup) => {
    const prev = { ...collapsedGroup };
    Object.keys(prev).forEach((currKey: string) => {
      prev[currKey as keyof typeof prev] = currKey === key ? !prev[currKey] : false;
    });
    setCollapsedGroup(prev);
  };

  // new field creation logic
  const formUtilRef = useRef<any>();
  const handleAddNewField = ({ field, view, family }: any) => {
    const nxtView: IFieldViews = getEmptyField(view.value) as IFieldViews;
    nxtView.id = field.key;
    nxtView.title = field.label;
    nxtView.family = family.value;
    setFormMeta({ ...formMeta, [nxtView.id]: nxtView });
    formUtilRef.current?.resetForm();
  };

  const handleDelete = (view: IViewType) => {
    const nxtFormMeta = { ...formMeta };
    delete nxtFormMeta[view.id];
    setFormMeta(nxtFormMeta);
  };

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
              <div className='col-12' key={groupName}>
                <Accordian
                  collapsed={collapsedGroup[groupName as keyof typeof collapsedGroup]}
                  onToggle={() => onToggle(groupName as keyof typeof collapsedGroup)}
                  header={headerView?.title}
                  body={
                    <div className='row'>
                      {groupedViews.map((view, i) => (
                        <Fragment key={view.id}>
                          <div className={`col-12 py-1 position-relative bg-light rounded ps-1 pe-3`}>
                            <div className='row align-items-center'>
                              {(Object.keys(view.customizableFields) as CustomizableFieldsKey[])
                                .sort(
                                  (fieldA, fieldB) => (fieldMeta[fieldA]?.order || 0) - (fieldMeta[fieldB]?.order || 0)
                                )
                                .filter(
                                  (fieldName) =>
                                    view[fieldName as keyof typeof view] ||
                                    view.customizableFields[fieldName as keyof typeof view.customizableFields]
                                )
                                .map((field) => {
                                  let type = fieldMeta[field]?.type;
                                  if (type instanceof Function) {
                                    type = type(view);
                                  }
                                  return (
                                    <div className={`col-4 ${type === 'boolean' ? 'pt-222 ' : ''}`} key={field}>
                                      {renderField(field, view, true, () => setFormMeta({ ...formMeta }))}
                                    </div>
                                  );
                                })}
                            </div>
                            <div
                              className={`${styles.deleteIcon} position-absolute ms-auto danger-text lh-1dot25 pointer`}
                              onClick={() => handleDelete(view)}
                            >
                              <img className='me-dot5' title='Delete' src={BinIcon} alt='' />
                            </div>
                          </div>
                          {groupedViews.length - 1 > i && <div className='col-12 divider' />}
                        </Fragment>
                      ))}
                    </div>
                  }
                />
              </div>
            );
          })}
        <div className='col-12'>
          <div className='p-1dot5 bg-light rounded'>
            <AddFieldForm
              onSubmit={handleAddNewField}
              fieldOptions={unAddedFields}
              formRef={(formUtil) => {
                formUtilRef.current = formUtil;
              }}
            />
          </div>
        </div>
      </div>
      <div className='mt-1 d-flex'>
        <button className='btn primary-btn ms-auto' onClick={() => onSubmit(JSON.parse(presentableJson))}>
          Submit
        </button>
      </div>
      <div className='mt-1 bg-black p-2'>
        <code>
          <pre style={{ fontSize: '1rem' }}>{presentableJson}</pre>
        </code>
      </div>
    </div>
  );
};

export default AccordianView;
