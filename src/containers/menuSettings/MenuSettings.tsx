import { useEffect, useState } from 'react';
import { Form } from 'react-final-form';
import { useSelector } from 'react-redux';

import { ReactComponent as InfoIcon } from '../../assets/images/Info-blue.svg';
import CustomTable from '../../components/customTable/CustomTable';
import DetailCard from '../../components/detailCard/DetailCard';
import Checkbox from '../../components/formFields/Checkbox';
import SelectInput from '../../components/formFields/SelectInput';
import TextInput from '../../components/formFields/TextInput';
import APPCONSTANTS from '../../constants/appConstants';
import useCountryId from '../../hooks/useCountryId';
import { getMenu, putMenu } from '../../services/menuAPI';
import { fetchUserRoles } from '../../services/userAPI';
import { roleSelector } from '../../store/user/selectors';
import toastCenter, { getErrorToastArgs } from '../../utils/toastCenter';
import useSecondLanguage, { NO_LANGUAGE_NAME } from '../../hooks/useSecondLanguage';
import { IRow, move, toItems, toRows } from './menuEdit';
import styles from './MenuSettings.module.scss';

const Chevron = ({ up }: { up?: boolean }) => (
  <svg width='14' height='8' viewBox='0 0 14 8' fill='currentColor' className={up ? styles.chevronUp : undefined}>
    <path d='M0 1.14343L7 8L14 1.14343L12.8335 0L7 5.71475L1.16653 0L0 1.14343Z' />
  </svg>
);

const APP_TYPE = 'COMMUNITY';
const MOBILE_SUITE = 'mob'; // roles that sign in to the app; the menu has no effect on web-only roles

interface IRoleOption {
  label: string;
  value: string;
}

type UpdateRow = (name: string, patch: Partial<IRow>) => void;

/** Cell renderers for the tabs table. Built at module scope by these factories so the page body stays readable and
 * the renderers are not redefined inside the component on every render (SonarQube S6478). CustomTable calls a
 * cellFormatter, so what they return is JSX from a plain function, not a component. */
const labelCell = (code: string | undefined, update: UpdateRow) => (r: IRow) => (
  <TextInput
    name={`label-${r.name}`}
    isShowLabel={false}
    required={false}
    removeErrorContainer={true}
    lang={code}
    value={(code && r.labels[code]) || ''}
    disabled={!r.on || !code}
    onChange={(e) => code && update(r.name, { labels: { ...r.labels, [code]: e.target.value } })}
  />
);

const orderCell = (moveRow: (name: string, by: number) => void) => (r: IRow) => (
  <div className='d-flex gap-0dot25'>
    <button
      type='button'
      className='btn btn-link p-0dot25'
      aria-label={`Move ${r.name} up`}
      disabled={!r.on}
      onClick={() => moveRow(r.name, -1)}
    >
      <Chevron up={true} />
    </button>
    <button
      type='button'
      className='btn btn-link p-0dot25'
      aria-label={`Move ${r.name} down`}
      disabled={!r.on}
      onClick={() => moveRow(r.name, 1)}
    >
      <Chevron />
    </button>
  </div>
);

const showCell = (update: UpdateRow) => (r: IRow) => (
  <Checkbox
    switchCheckbox={true}
    size='small'
    name={`show-${r.name}`}
    aria-label={`Show ${r.name}`}
    checked={r.on}
    onChange={(e) => update(r.name, { on: e.target.checked })}
  />
);

/**
 * Lets a Super Admin turn the main tabs of a community role on or off, order them and label them per language (UHIS-3240).
 * Edits the menu of the user's country; a country without its own menu starts from the all-country one.
 * UHIS-4043: a DetailCard with a SelectInput for the role and the tabs in a CustomTable, edited in place and saved
 * together, because their order is part of what is saved.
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
        const all = Object.values(data?.entity || {}).flat() as {
          name: string;
          appTypes?: string[];
          suiteAccessName?: string;
        }[];
        setRoles(
          all.filter((r) => r.suiteAccessName === MOBILE_SUITE && r.appTypes?.includes(APP_TYPE)).map((r) => r.name)
        );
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

  const update = (name: string, patch: Partial<IRow>) =>
    setRows(rows.map((r) => (r.name === name ? { ...r, ...patch } : r)));

  const moveRow = (name: string, by: number) => {
    const from = rows.findIndex((r) => r.name === name);
    setRows(move(rows, from, from + by));
  };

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

  const roleOptions: IRoleOption[] = roles.map((r) => ({ label: r, value: r }));

  const columns = [
    { id: 1, name: 'name', label: 'Tab', width: '30%' },
    {
      id: 2,
      name: 'labels',
      label: languageName,
      width: '45%',
      cellFormatter: labelCell(code, update)
    },
    {
      id: 3,
      name: 'order',
      label: 'Order',
      width: '15%',
      cellFormatter: orderCell(moveRow)
    },
    {
      id: 4,
      name: 'on',
      label: 'Show',
      width: '10%',
      cellFormatter: showCell(update)
    }
  ];

  return (
    <div className='d-flex flex-column gap-0dot625' data-testid='menu-settings'>
      <DetailCard header={roleName ? `Menu of ${roleName}` : 'Menu Settings'}>
        <>
          <div className='row px-1dot25 pt-1'>
            <div className='col-lg-4 col-sm-6'>
              {/* SelectInput needs a react-final-form form around it; the choice stays in this page's own state */}
              <Form
                onSubmit={() => undefined}
                render={() => (
                  <SelectInput
                    label='Role'
                    placeholder='Select a role'
                    required={false}
                    input={undefined}
                    options={roleOptions}
                    value={roleOptions.find((o) => o.value === roleName) ?? (null as unknown as IRoleOption)}
                    // the menu opens over the card, which clips what overflows it
                    isModel={true}
                    onChange={(next: IRoleOption | null) => setRoleName(next?.value ?? '')}
                  />
                )}
              />
            </div>
            <div className='col-auto d-flex align-items-center'>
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
          </div>
          {showHelp && (
            <p className='fs-0dot875 charcoal-grey-text px-1dot25 mb-0dot5' data-testid='menu-help'>
              This turns the main tabs of the app on or off, sets their order and their labels. Service tiles on the
              home screen come from the workflows, not from here. Turning SERVICE RECIPIENT or MY PATIENTS on or off
              also changes which list screen and list filters the role gets (SK: Services, FO/PO and CHCP: Member
              Search, Nurse: Advanced Search). A change can take a few seconds to reach every server.
            </p>
          )}
          {roleName && (
            <>
              <p className='fs-0dot875 charcoal-grey-text px-1dot25 mb-0dot5' data-testid='menu-intro'>
                A tab with no {languageName} label shows its default text. Only the {languageName} label can be edited
                here.
              </p>
              <CustomTable
                rowData={rows}
                columnsDef={columns}
                rowIdKey='name'
                isEdit={false}
                isDelete={false}
                noDataText='This role has no tabs.'
              />
              <div className='d-flex justify-content-end px-1dot25 py-1'>
                <button type='button' className='btn primary-btn' disabled={busy || !rows.length} onClick={save}>
                  Save
                </button>
              </div>
            </>
          )}
        </>
      </DetailCard>
    </div>
  );
};

export default MenuSettings;
