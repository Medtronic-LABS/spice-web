import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';

import { ReactComponent as InfoIcon } from '../../assets/images/Info-blue.svg';
import APPCONSTANTS from '../../constants/appConstants';
import useCountryId from '../../hooks/useCountryId';
import { getMenu, putMenu } from '../../services/menuAPI';
import { fetchUserRoles } from '../../services/userAPI';
import { roleSelector } from '../../store/user/selectors';
import toastCenter, { getErrorToastArgs } from '../../utils/toastCenter';
import useSecondLanguage, { NO_LANGUAGE_NAME } from '../../hooks/useSecondLanguage';
import { IRow, move, toItems, toRows } from './menuEdit';

const Chevron = ({ up }: { up?: boolean }) => (
  <svg width='14' height='8' viewBox='0 0 14 8' fill='currentColor' style={up ? { transform: 'rotate(180deg)' } : undefined}>
    <path d='M0 1.14343L7 8L14 1.14343L12.8335 0L7 5.71475L1.16653 0L0 1.14343Z' />
  </svg>
);

const APP_TYPE = 'COMMUNITY';
const MOBILE_SUITE = 'mob'; // roles that sign in to the app; the menu has no effect on web-only roles

/**
 * Lets a Super Admin turn the main tabs of a community role on or off, order them and label them per language (UHIS-3240).
 * Edits the menu of the user's country; a country without its own menu starts from the all-country one.
 * @return {React.ReactElement}
 */
const MenuSettings = (): React.ReactElement => {
  const countryId = useCountryId();
  const role = useSelector(roleSelector);
  const [roles, setRoles] = useState<string[]>([]);
  const language = useSecondLanguage();
  const code = language?.code;
  const languageName = language?.name || NO_LANGUAGE_NAME;
  const [roleName, setRoleName] = useState('');
  const [rows, setRows] = useState<IRow[]>([]);
  const [busy, setBusy] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    fetchUserRoles(countryId)
      .then(({ data }) => {
        const all = Object.values(data?.entity || {}).flat() as { name: string; appTypes?: string[]; suiteAccessName?: string }[];
        setRoles(all.filter((r) => r.suiteAccessName === MOBILE_SUITE && r.appTypes?.includes(APP_TYPE)).map((r) => r.name));
      })
      .catch((e) => toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.OOPS, APPCONSTANTS.MENU_FETCH_ERROR)));
  }, [countryId]);

  useEffect(() => {
    if (!roleName) return;
    setBusy(true);
    // No row for this country yet: show the all-country menu, saving then creates the country row.
    getMenu(roleName, countryId, APP_TYPE)
      .catch(() => getMenu(roleName, null, APP_TYPE))
      .then(({ data }) => setRows(toRows(data.entity, code)))
      .catch((e) => {
        setRows([]);
        toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.OOPS, APPCONSTANTS.MENU_FETCH_ERROR));
      })
      .finally(() => setBusy(false));
  }, [roleName, countryId, code]);

  const update = (i: number, patch: Partial<IRow>) => setRows(rows.map((r, j) => (j === i ? { ...r, ...patch } : r)));

  const save = () => {
    const items = toItems(rows);
    if (!items.length || items.some((i) => !i.displayValue)) {
      toastCenter.error(APPCONSTANTS.OOPS, APPCONSTANTS.MENU_VALIDATION_ERROR);
      return;
    }
    setBusy(true);
    putMenu({ roleName, countryId, appType: APP_TYPE, items })
      .then(() => toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.MENU_SAVE_SUCCESS))
      .catch((e) => toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.OOPS, APPCONSTANTS.MENU_SAVE_ERROR)))
      .finally(() => setBusy(false));
  };

  if (role !== APPCONSTANTS.ROLES.SUPER_ADMIN && role !== APPCONSTANTS.ROLES.SUPER_USER) {
    return <></>;
  }

  return (
    <div className='row g-0dot625'>
      <div className='col-12'>
        <div className='d-flex align-items-center gap-2 mb-3'>
          <select
            aria-label='Role'
            className='form-select'
            style={{ width: 320 }}
            value={roleName}
            onChange={(e) => setRoleName(e.target.value)}
          >
            <option value=''>Select a role</option>
            {roles.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
          <button
            type='button'
            className='btn btn-link p-0'
            aria-label='About this screen'
            aria-expanded={showHelp}
            onClick={() => setShowHelp(!showHelp)}
          >
            <InfoIcon width={20} height={20} />
          </button>
        </div>
        {showHelp && (
          <p>
            This turns the main tabs of the app on or off, sets their order and their labels. Service tiles on the home
            screen come from the workflows, not from here. Turning SERVICE RECIPIENT or MY PATIENTS on or off also changes
            which list screen and list filters the role gets (SK: Services, FO/PO and CHCP: Member Search, Nurse:
            Advanced Search). A change can take a few seconds to reach every server.
          </p>
        )}
        {roleName && (
          <>
            <p className='text-muted'>
              A tab with no {languageName} label shows its default text. Only the {languageName} label can be edited
              here.
            </p>
            <div className='d-flex align-items-center gap-2 mb-2 fw-bold'>
              <span style={{ width: 24 }}>Show</span>
              <span style={{ width: 220 }}>Tab</span>
              <span style={{ width: 320 }}>{languageName}</span>
              <span style={{ width: 64 }}>Order</span>
            </div>
            {rows.map((r, i) => (
              <div key={r.name} className='d-flex align-items-center gap-2 mb-2'>
                <input
                  type='checkbox'
                  style={{ width: 24 }}
                  aria-label={`Show ${r.name}`}
                  checked={r.on}
                  onChange={(e) => update(i, { on: e.target.checked })}
                />
                <span style={{ width: 220 }}>{r.name}</span>
                <input
                  aria-label={`${r.name} ${languageName} label`}
                  className='form-control'
                  style={{ width: 320 }}
                  lang={code}
                  value={(code && r.labels[code]) || ''}
                  disabled={!r.on || !code}
                  onChange={(e) => code && update(i, { labels: { ...r.labels, [code]: e.target.value } })}
                />
                <span style={{ width: 64 }}>
                  <button type='button' className='btn btn-link p-1' aria-label={`Move ${r.name} up`} disabled={!r.on} onClick={() => setRows(move(rows, i, i - 1))}>
                    <Chevron up />
                  </button>
                  <button type='button' className='btn btn-link p-1' aria-label={`Move ${r.name} down`} disabled={!r.on} onClick={() => setRows(move(rows, i, i + 1))}>
                    <Chevron />
                  </button>
                </span>
              </div>
            ))}
            <button type='button' className='btn btn-primary' disabled={busy || !rows.length} onClick={save}>
              Save
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default MenuSettings;
