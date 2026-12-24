import { useCallback, useEffect, useState } from 'react';
import { Form } from 'react-final-form';
import { useSelector } from 'react-redux';

import CustomTable from '../../components/customTable/CustomTable';
import DetailCard from '../../components/detailCard/DetailCard';
import Checkbox from '../../components/formFields/Checkbox';
import SelectInput from '../../components/formFields/SelectInput';
import TextInput from '../../components/formFields/TextInput';
import ModalForm from '../../components/modal/ModalForm';
import APPCONSTANTS from '../../constants/appConstants';
import {
  addValue,
  editSymptom,
  editValue,
  getCategories,
  getSymptoms,
  getSymptomTypes,
  getValues,
  IMetaCategory,
  IMetaValue
} from '../../services/metaValuesAPI';
import { roleSelector } from '../../store/user/selectors';
import { plural } from '../../utils/commonUtils';
import toastCenter, { getErrorToastArgs } from '../../utils/toastCenter';
import useSecondLanguage, { NO_LANGUAGE_NAME } from '../../hooks/useSecondLanguage';
import { isChanged, labelOf, toEdit, toNew, toOrder, withLabel } from './metaValues';

/**
 * Lets a Super Admin manage the values of a list (population types, HIV statuses and so on): add a value, change its
 * label, order and second-language label (the server's culture table), and deactivate or reactivate it (UHIS-3248). Nothing is deleted and the value key
 * never changes, because records refer to it. The server checks the request and its message is shown on a failure.
 * UHIS-4043: the list picker is a SelectInput, the values are a CustomTable, and a value is edited or added in the
 * shared ModalForm, like the other edit screens.
 * @return {React.ReactElement}
 */
const SYMPTOM = 'symptom:';

interface IListOption {
  label: string;
  value: string;
}

const EMPTY_NEW = { value: '', name: '', label: '' };

/** Cell renderers for the values table, at module scope so they are not rebuilt inside the page on every render
 * (SonarQube S6478). CustomTable calls a cellFormatter, so these are plain functions, not components. */
const displayValueCell = (code: string | undefined) => (row: IMetaValue) =>
  labelOf(row, code) || <span className='charcoal-grey-text'>-</span>;

/** The rows as this page shows them: a symptom is always active here, it is neither added nor switched off here. */
const toValueRows = (entityList: IMetaValue[] | undefined, symptoms: boolean): IMetaValue[] =>
  (entityList || []).map((v) => (symptoms ? { ...v, active: true } : v));

/** The list this category names, without the marker that tells a symptom list from an ordinary one. */
const listNameOf = (category: string): string =>
  category.startsWith(SYMPTOM) ? category.slice(SYMPTOM.length) : category;

/** List Values is a Super Admin / Super User screen; everyone else gets an empty page. */
const canManageListValues = (role: string): boolean =>
  role === APPCONSTANTS.ROLES.SUPER_ADMIN || role === APPCONSTANTS.ROLES.SUPER_USER;

const statusCell = (row: IMetaValue) => (
  <span data-testid={`status-${row.value}`}>{row.active ? 'Active' : 'Inactive'}</span>
);

const ListValues = (): React.ReactElement => {
  const role = useSelector(roleSelector);
  const [categories, setCategories] = useState<IMetaCategory[]>([]);
  const [symptomTypes, setSymptomTypes] = useState<IMetaCategory[]>([]);
  const [category, setCategory] = useState('');
  const [saved, setSaved] = useState<IMetaValue[]>([]);
  const [busy, setBusy] = useState(false);
  // the value open in the edit modal, with the changes made there; saved[] keeps what the server has
  const [editing, setEditing] = useState<IMetaValue | null>(null);
  const [fresh, setFresh] = useState<typeof EMPTY_NEW | null>(null);
  const language = useSecondLanguage();
  const code = language?.code;
  const languageName = language?.name || NO_LANGUAGE_NAME;

  const fail = (e: unknown, fallback: string) =>
    toastCenter.error(...getErrorToastArgs(e as Error, APPCONSTANTS.OOPS, fallback));

  const isSymptom = category.startsWith(SYMPTOM);

  const load = useCallback((selected: string) => {
    const symptoms = selected.startsWith(SYMPTOM);
    (symptoms ? getSymptoms(selected.slice(SYMPTOM.length)) : getValues(selected))
      .then(({ data }) => setSaved(toValueRows(data.entityList, symptoms)))
      .catch((e) => fail(e, APPCONSTANTS.LIST_VALUES_FETCH_ERROR));
  }, []);

  useEffect(() => {
    getCategories()
      .then(({ data }) => setCategories(data.entityList || []))
      .catch((e) => fail(e, APPCONSTANTS.LIST_VALUES_FETCH_ERROR));
    getSymptomTypes()
      .then(({ data }) => setSymptomTypes(data.entityList || []))
      .catch((e) => fail(e, APPCONSTANTS.LIST_VALUES_FETCH_ERROR));
  }, []);

  useEffect(() => {
    if (category) load(category);
  }, [category, load]);

  const original = editing ? saved.find((s) => s.id === editing.id) : undefined;
  const canSave = !!editing && !!original && !busy && isChanged(editing, original, code);
  const canAdd = !!fresh && !busy && !!fresh.value.trim() && !!fresh.name.trim();

  const save = () => {
    // the modal also submits on Enter, so the same checks as the button
    if (!editing || !canSave) return;
    const row = editing;
    setBusy(true);
    (isSymptom
      ? editSymptom(row.id, { displayOrder: row.displayOrder, displayValues: toEdit(row).displayValues })
      : editValue(row.id, toEdit(row))
    )
      .then(({ data }) => {
        setSaved(saved.map((s) => (s.id === row.id ? data.entity : s)));
        setEditing(null);
        toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.LIST_VALUES_SAVE_SUCCESS);
      })
      .catch((e) => fail(e, APPCONSTANTS.LIST_VALUES_SAVE_ERROR))
      .finally(() => setBusy(false));
  };

  const add = () => {
    if (!fresh || !canAdd) return;
    setBusy(true);
    addValue(toNew(category, fresh.value, fresh.name, fresh.label, code))
      .then(() => {
        setFresh(null);
        load(category);
        toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.LIST_VALUES_SAVE_SUCCESS);
      })
      .catch((e) => fail(e, APPCONSTANTS.LIST_VALUES_SAVE_ERROR))
      .finally(() => setBusy(false));
  };

  if (!canManageListValues(role)) {
    return <></>;
  }

  const listOptions = [
    {
      label: 'Lists',
      options: categories.map((c) => ({ label: `${c.category} (${c.active}/${c.total})`, value: c.category }))
    },
    {
      label: 'Symptoms (label and order only)',
      options: symptomTypes.map((c) => ({ label: `${c.category} (${c.total})`, value: `${SYMPTOM}${c.category}` }))
    }
  ];
  const selectedOption = listOptions.flatMap((g) => g.options).find((o) => o.value === category);
  const listName = listNameOf(category);

  const columns = [
    { id: 1, name: 'value', label: 'Key', width: isSymptom ? '30%' : '24%' },
    { id: 2, name: 'name', label: 'Name', width: '30%' },
    {
      id: 3,
      name: 'displayValues',
      label: languageName,
      width: '30%',
      cellFormatter: displayValueCell(code)
    },
    {
      id: 4,
      name: 'displayOrder',
      label: 'Order',
      width: '10%',
      cellFormatter: (row: IMetaValue) => row.displayOrder ?? '-'
    },
    ...(isSymptom
      ? []
      : [
          {
            id: 5,
            name: 'active',
            label: 'Status',
            width: '6%',
            cellFormatter: statusCell
          }
        ])
  ];

  return (
    <div className='d-flex flex-column gap-0dot625' data-testid='list-values'>
      <DetailCard
        header={category ? `${listName} · ${plural(saved.length, 'value')}` : 'List Values'}
        buttonLabel={category && !isSymptom ? 'Add Value' : undefined}
        onButtonClick={() => setFresh({ ...EMPTY_NEW })}
      >
        <>
          <div className='row px-1dot25 pt-1'>
            <div className='col-lg-4 col-sm-6'>
              {/* SelectInput needs a react-final-form form around it; the choice stays in this page's own state */}
              <Form
                onSubmit={() => undefined}
                render={() => (
                  <SelectInput
                    label='List'
                    placeholder='Select a list'
                    required={false}
                    input={undefined}
                    options={listOptions}
                    value={selectedOption ?? (null as unknown as IListOption)}
                    // the menu opens over the card, which clips what overflows it
                    isModel={true}
                    onChange={(next: IListOption | null) => setCategory(next?.value ?? '')}
                  />
                )}
              />
            </div>
          </div>
          {category && (
            <>
              <p className='fs-0dot875 charcoal-grey-text px-1dot25 mb-0dot5' data-testid='list-values-intro'>
                {isSymptom
                  ? `Only the ${languageName} label and the order of a symptom can be changed here. The name cannot, because the risk and assessment logic relies on it, and a symptom cannot be added or switched off. A symptom with no ${languageName} label shows its name.`
                  : `A value that is switched off is no longer offered in the app, but records that already use it keep it. The key cannot be changed and a value cannot be deleted. A value with no ${languageName} label shows its name.`}
              </p>
              <CustomTable
                rowData={saved}
                columnsDef={columns}
                isEdit={true}
                isDelete={false}
                onRowEdit={(row: IMetaValue) => setEditing({ ...row })}
                noDataText='No values in this list.'
              />
            </>
          )}
        </>
      </DetailCard>

      <ModalForm
        show={!!editing}
        title={editing ? `Edit ${editing.value}` : ''}
        cancelText='Cancel'
        submitText='Save'
        submitTestId='list-value-save'
        submitDisabled={!canSave}
        handleCancel={() => setEditing(null)}
        handleFormSubmit={save}
      >
        {editing ? (
          <div className='row gy-1' data-testid='list-value-edit'>
            <div className='col-sm-6'>
              <TextInput
                name='list-value-name'
                label='Name'
                value={editing.name}
                readOnly={isSymptom}
                disabled={isSymptom}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              />
            </div>
            <div className='col-sm-6'>
              <TextInput
                name='list-value-label'
                label={languageName}
                required={false}
                lang={code}
                disabled={!code}
                value={labelOf(editing, code)}
                onChange={(e) => setEditing(withLabel(editing, code, e.target.value))}
              />
            </div>
            <div className='col-sm-6'>
              <TextInput
                name='list-value-order'
                label='Order'
                required={false}
                value={editing.displayOrder ?? ''}
                onChange={(e) => setEditing({ ...editing, displayOrder: toOrder(e.target.value) })}
              />
            </div>
            {!isSymptom && (
              <div className='col-sm-6 d-flex align-items-end'>
                <Checkbox
                  switchCheckbox={true}
                  label='Active'
                  name='list-value-active'
                  checked={editing.active}
                  onChange={(e) => setEditing({ ...editing, active: e.target.checked })}
                />
              </div>
            )}
          </div>
        ) : (
          <></>
        )}
      </ModalForm>

      <ModalForm
        show={!!fresh}
        title={`Add a value to ${listName}`}
        cancelText='Cancel'
        submitText='Add'
        submitTestId='list-value-add'
        submitDisabled={!canAdd}
        handleCancel={() => setFresh(null)}
        handleFormSubmit={add}
      >
        {fresh ? (
          <div className='row gy-1' data-testid='list-value-new'>
            <div className='col-sm-6'>
              <TextInput
                name='new-key'
                label='Key'
                value={fresh.value}
                onChange={(e) => setFresh({ ...fresh, value: e.target.value })}
              />
            </div>
            <div className='col-sm-6'>
              <TextInput
                name='new-name'
                label='Name'
                value={fresh.name}
                onChange={(e) => setFresh({ ...fresh, name: e.target.value })}
              />
            </div>
            <div className='col-sm-6'>
              <TextInput
                name='new-label'
                label={languageName}
                required={false}
                placeholder='Optional'
                lang={code}
                disabled={!code}
                value={fresh.label}
                onChange={(e) => setFresh({ ...fresh, label: e.target.value })}
              />
            </div>
          </div>
        ) : (
          <></>
        )}
      </ModalForm>
    </div>
  );
};

export default ListValues;
