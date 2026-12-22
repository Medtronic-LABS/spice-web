import { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';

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
import toastCenter, { getErrorToastArgs } from '../../utils/toastCenter';
import useSecondLanguage, { NO_LANGUAGE_NAME } from '../../hooks/useSecondLanguage';
import { isChanged, labelOf, toEdit, toNew, toOrder, withLabel } from './metaValues';

/**
 * Lets a Super Admin manage the values of a list (population types, HIV statuses and so on): add a value, change its
 * label, order and second-language label (the server's culture table), and deactivate or reactivate it (UHIS-3248). Nothing is deleted and the value key
 * never changes, because records refer to it. The server checks the request and its message is shown on a failure.
 * @return {React.ReactElement}
 */
const SYMPTOM = 'symptom:';

const ListValues = (): React.ReactElement => {
  const role = useSelector(roleSelector);
  const [categories, setCategories] = useState<IMetaCategory[]>([]);
  const [symptomTypes, setSymptomTypes] = useState<IMetaCategory[]>([]);
  const [category, setCategory] = useState('');
  const [saved, setSaved] = useState<IMetaValue[]>([]);
  const [rows, setRows] = useState<IMetaValue[]>([]);
  const [busy, setBusy] = useState(false);
  const [fresh, setFresh] = useState({ value: '', name: '', label: '' });
  const language = useSecondLanguage();
  const code = language?.code;
  const languageName = language?.name || NO_LANGUAGE_NAME;

  const fail = (e: unknown, fallback: string) =>
    toastCenter.error(...getErrorToastArgs(e as Error, APPCONSTANTS.OOPS, fallback));

  const isSymptom = category.startsWith(SYMPTOM);

  const load = useCallback((selected: string) => {
    const symptoms = selected.startsWith(SYMPTOM);
    (symptoms ? getSymptoms(selected.slice(SYMPTOM.length)) : getValues(selected))
      .then(({ data }) => {
        // A symptom is always active here: it is neither added nor switched off from this page.
        const list: IMetaValue[] = (data.entityList || []).map((v: IMetaValue) =>
          symptoms ? { ...v, active: true } : v
        );
        setSaved(list);
        setRows(list);
      })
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

  const update = (id: number, next: IMetaValue) => setRows(rows.map((r) => (r.id === id ? next : r)));

  const save = (row: IMetaValue) => {
    setBusy(true);
    (isSymptom
      ? editSymptom(row.id, { displayOrder: row.displayOrder, displayValues: toEdit(row).displayValues })
      : editValue(row.id, toEdit(row))
    )
      .then(({ data }) => {
        setSaved(saved.map((s) => (s.id === row.id ? data.entity : s)));
        update(row.id, data.entity);
        toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.LIST_VALUES_SAVE_SUCCESS);
      })
      .catch((e) => fail(e, APPCONSTANTS.LIST_VALUES_SAVE_ERROR))
      .finally(() => setBusy(false));
  };

  const add = () => {
    setBusy(true);
    addValue(toNew(category, fresh.value, fresh.name, fresh.label, code))
      .then(() => {
        setFresh({ value: '', name: '', label: '' });
        load(category);
        toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.LIST_VALUES_SAVE_SUCCESS);
      })
      .catch((e) => fail(e, APPCONSTANTS.LIST_VALUES_SAVE_ERROR))
      .finally(() => setBusy(false));
  };

  if (role !== APPCONSTANTS.ROLES.SUPER_ADMIN && role !== APPCONSTANTS.ROLES.SUPER_USER) {
    return <></>;
  }

  return (
    <div className='row g-0dot625'>
      <div className='col-12'>
        <select
          aria-label='List'
          className='form-select mb-3'
          style={{ width: 320 }}
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value=''>Select a list</option>
          <optgroup label='Lists'>
            {categories.map((c) => (
              <option key={c.category} value={c.category}>
                {c.category} ({c.active}/{c.total})
              </option>
            ))}
          </optgroup>
          <optgroup label='Symptoms (label and order only)'>
            {symptomTypes.map((c) => (
              <option key={c.category} value={`${SYMPTOM}${c.category}`}>
                {c.category} ({c.total})
              </option>
            ))}
          </optgroup>
        </select>
        {category && (
          <>
            <p className='text-muted'>
              {isSymptom
                ? `Only the ${languageName} label and the order of a symptom can be changed here. The name cannot, because the risk and assessment logic relies on it, and a symptom cannot be added or switched off. A symptom with no ${languageName} label shows its name.`
                : `A value that is switched off is no longer offered in the app, but records that already use it keep it. The key cannot be changed and a value cannot be deleted. A value with no ${languageName} label shows its name.`}
            </p>
            <div className='d-flex align-items-center gap-2 mb-2 fw-bold'>
              <span style={{ width: 50 }}>Active</span>
              <span style={{ width: 200 }}>Key</span>
              <span style={{ width: 240 }}>Name</span>
              <span style={{ width: 240 }}>{languageName}</span>
              <span style={{ width: 80 }}>Order</span>
            </div>
            {rows.map((r, i) => (
              <div key={r.id} className='d-flex align-items-center gap-2 mb-2'>
                {isSymptom ? (
                  <span style={{ width: 50 }} />
                ) : (
                  <input
                    type='checkbox'
                    style={{ width: 50 }}
                    aria-label={`Active ${r.value}`}
                    checked={r.active}
                    onChange={(e) => update(r.id, { ...r, active: e.target.checked })}
                  />
                )}
                <span style={{ width: 200 }}>{r.value}</span>
                <input
                  aria-label={`${r.value} name`}
                  className='form-control'
                  style={{ width: 240 }}
                  value={r.name}
                  readOnly={isSymptom}
                  onChange={(e) => update(r.id, { ...r, name: e.target.value })}
                />
                <input
                  aria-label={`${r.value} ${languageName}`}
                  className='form-control'
                  style={{ width: 240 }}
                  lang={code}
                  disabled={!code}
                  value={labelOf(r, code)}
                  onChange={(e) => update(r.id, withLabel(r, code, e.target.value))}
                />
                <input
                  aria-label={`${r.value} order`}
                  className='form-control'
                  style={{ width: 80 }}
                  value={r.displayOrder ?? ''}
                  onChange={(e) => update(r.id, { ...r, displayOrder: toOrder(e.target.value) })}
                />
                <button
                  type='button'
                  className='btn btn-primary'
                  disabled={busy || !isChanged(r, saved[i], code)}
                  onClick={() => save(r)}
                >
                  Save
                </button>
              </div>
            ))}
            {!isSymptom && <h6 className='mt-4'>Add a value to {category}</h6>}
            {!isSymptom && (
              <div className='d-flex align-items-center gap-2'>
                <input
                  aria-label='New key'
                  placeholder='Key'
                  className='form-control'
                  style={{ width: 200 }}
                  value={fresh.value}
                  onChange={(e) => setFresh({ ...fresh, value: e.target.value })}
                />
                <input
                  aria-label='New name'
                  placeholder='Name'
                  className='form-control'
                  style={{ width: 240 }}
                  value={fresh.name}
                  onChange={(e) => setFresh({ ...fresh, name: e.target.value })}
                />
                <input
                  aria-label={`New ${languageName}`}
                  placeholder={`${languageName} (optional)`}
                  className='form-control'
                  style={{ width: 240 }}
                  lang={code}
                  disabled={!code}
                  value={fresh.label}
                  onChange={(e) => setFresh({ ...fresh, label: e.target.value })}
                />
                <button
                  type='button'
                  className='btn btn-primary'
                  disabled={busy || !fresh.value.trim() || !fresh.name.trim()}
                  onClick={add}
                >
                  Add
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default ListValues;
