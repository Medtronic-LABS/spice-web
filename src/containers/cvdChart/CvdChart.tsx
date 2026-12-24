import { useEffect, useMemo, useState } from 'react';
import { Form } from 'react-final-form';
import { useSelector } from 'react-redux';

import CustomTable from '../../components/customTable/CustomTable';
import DetailCard from '../../components/detailCard/DetailCard';
import SelectInput from '../../components/formFields/SelectInput';
import TextInput from '../../components/formFields/TextInput';
import APPCONSTANTS from '../../constants/appConstants';
import { getCvdCharts, ICvdChart, ICvdChartRow, saveCvdChart } from '../../services/cvdChartAPI';
import { roleSelector } from '../../store/user/selectors';
import toastCenter, { getErrorToastArgs } from '../../utils/toastCenter';
import { bandsOf, cellIndex, changesBetween, cloneChart, entryLabel, Field, levelsOf, setCell } from './chartRows';

interface IOption {
  label: string;
  value: string;
}

const option = (label: string, value: string | number): IOption => ({ label, value: String(value) });

const chartName = (r: ICvdChartRow) =>
  r.countryId === null ? `Chart ${r.id} (all countries)` : `Chart ${r.id} (country ${r.countryId})`;

/**
 * The heart-disease (CVD) risk chart the app uses to turn age, gender, smoking, BMI and blood pressure into a score
 * (UHIS-3415). A Super Admin can change the score and the risk level in a cell. The age, BMI and blood pressure bands
 * cannot be changed here, nor which cells exist: the app reads that shape. The rules that combine the readings stay in
 * code. The server checks the chart and its message is shown on a rejected save. A save reaches handsets the next time
 * they sync.
 * UHIS-4043: a DetailCard with SelectInput pickers, the grid in a CustomTable with TextInput and SelectInput cells, and
 * the standard buttons. The whole chart is still saved at once.
 * @return {React.ReactElement}
 */
const CvdChart = (): React.ReactElement => {
  const role = useSelector(roleSelector);
  const [rows, setRows] = useState<ICvdChartRow[]>([]);
  const [rowId, setRowId] = useState<number | null>(null);
  const [original, setOriginal] = useState<ICvdChart>({});
  const [edited, setEdited] = useState<ICvdChart>({});
  const [section, setSection] = useState('');
  const [entry, setEntry] = useState(0);
  const [busy, setBusy] = useState(false);

  const load = (list: ICvdChartRow[], id: number | null) => {
    const row = list.find((r) => r.id === id) ?? list[0];
    if (!row) return;
    setRowId(row.id);
    setOriginal(cloneChart(row.chart));
    setEdited(cloneChart(row.chart));
    setSection(Object.keys(row.chart)[0] ?? '');
    setEntry(0);
  };

  useEffect(() => {
    getCvdCharts()
      .then(({ data }) => {
        const list: ICvdChartRow[] = data?.entityList || [];
        setRows(list);
        load(list, null);
      })
      .catch((e) => toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.OOPS, APPCONSTANTS.CVD_CHART_FETCH_ERROR)));
  }, []);

  const changes = useMemo(() => changesBetween(original, edited), [original, edited]);
  const levels = useMemo(() => levelsOf(original), [original]);

  const save = () => {
    if (rowId === null) return;
    setBusy(true);
    saveCvdChart(rowId, edited)
      .then(({ data }) => {
        toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.CVD_CHART_SAVE_SUCCESS);
        const saved = data?.entity?.chart as ICvdChart | undefined;
        if (saved) {
          setOriginal(cloneChart(saved));
          setEdited(cloneChart(saved));
        }
      })
      .catch((e) => toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.OOPS, APPCONSTANTS.CVD_CHART_SAVE_ERROR)))
      .finally(() => setBusy(false));
  };

  if (role !== APPCONSTANTS.ROLES.SUPER_ADMIN && role !== APPCONSTANTS.ROLES.SUPER_USER) {
    return <></>;
  }
  if (!rows.length || !section) {
    return <></>;
  }

  const entries = edited[section] || [];
  const current = entries[entry];
  const bmis = current ? bandsOf(current, 'bmi') : [];
  const sbps = current ? bandsOf(current, 'sbp') : [];

  const edit = (cell: number, field: Field, text: string) =>
    setEdited(setCell(edited, section, entry, cell, field, text));
  const changed = (cell: number, field: Field) =>
    changes.some((c) => c.section === section && c.entry === entry && c.cell === cell && c.field === field);
  // a changed field is tinted, so the edits stand out in the grid
  const tint = (cell: number, field: Field) => `rounded ${changed(cell, field) ? 'bg-warning-subtle' : ''}`;

  const chartOptions = rows.map((r) => option(chartName(r), r.id));
  const entryOptions = entries.map((en, i) => option(entryLabel(en), i));
  const levelOptions = levels.map((level) => option(level, level));

  const gridCell = (sbp: string, bmi: string) => {
    const cell = cellIndex(current, bmi, sbp);
    if (cell < 0) {
      return <span className='charcoal-grey-text'>-</span>;
    }
    const value = current.risk_factors[cell];
    return (
      <div className='d-flex flex-column gap-0dot25' data-testid='cvd-cell'>
        <div className={tint(cell, 'risk_score')}>
          <TextInput
            name={`Score for BMI ${bmi}, SBP ${sbp}`}
            isShowLabel={false}
            required={false}
            removeErrorContainer={true}
            inputMode='numeric'
            value={String(value.risk_score ?? '')}
            onChange={(e) => edit(cell, 'risk_score', e.target.value)}
          />
        </div>
        <div className={tint(cell, 'risk_level')} data-testid='cvd-level'>
          <SelectInput
            label={`Risk level for BMI ${bmi}, SBP ${sbp}`}
            showOnlyDropdown={true}
            input={undefined}
            options={levelOptions}
            value={option(value.risk_level, value.risk_level)}
            // the menu opens over the card and the table, which clip what overflows them
            isModel={true}
            onChange={(next: IOption) => edit(cell, 'risk_level', next.value)}
          />
        </div>
      </div>
    );
  };

  const columns = [
    { id: 0, name: 'sbp', label: String.raw`Systolic BP \ BMI`, width: '12%' },
    ...bmis.map((bmi, i) => ({
      id: i + 1,
      name: `bmi-${i}`,
      label: bmi,
      cellFormatter: ({ sbp }: { sbp: string }) => gridCell(sbp, bmi)
    }))
  ];

  return (
    <div className='d-flex flex-column gap-0dot625' data-testid='cvd-chart'>
      {/* SelectInput needs a react-final-form form around it; every value stays in this page's own state */}
      <Form
        onSubmit={() => undefined}
        render={() => (
          <DetailCard header='CVD Risk Chart'>
            <>
              <p className='fs-0dot875 charcoal-grey-text px-1dot25 pt-1 mb-0dot5' data-testid='cvd-intro'>
                The score and risk level the app shows for each combination of age, gender, smoking, BMI and systolic
                blood pressure. You can change the score (0 to 100) and the risk level in a cell. The age, BMI and blood
                pressure bands cannot be changed here. A change reaches a handset the next time it syncs.
              </p>
              <div className='row g-0dot625 px-1dot25 mt-0dot5 mb-0dot5'>
                {rows.length > 1 && (
                  <div className='col-lg-4 col-sm-6'>
                    <SelectInput
                      label='Chart'
                      required={false}
                      input={undefined}
                      options={chartOptions}
                      value={chartOptions.find((o) => o.value === String(rowId))}
                      isModel={true}
                      onChange={(next: IOption | null) => next && load(rows, Number(next.value))}
                    />
                  </div>
                )}
                <div className='col-lg-4 col-sm-6'>
                  <SelectInput
                    label='Age, gender and smoking'
                    required={false}
                    input={undefined}
                    options={entryOptions}
                    value={entryOptions[entry]}
                    isModel={true}
                    onChange={(next: IOption | null) => next && setEntry(Number(next.value))}
                  />
                </div>
              </div>
              <CustomTable
                rowData={sbps.map((sbp) => ({ sbp }))}
                columnsDef={columns}
                rowIdKey='sbp'
                isEdit={false}
                isDelete={false}
              />
              <div className='px-1dot25 py-1' data-testid='cvd-changes'>
                <div className='primary-title mb-0dot25'>
                  {changes.length === 0 ? 'No changes' : `${changes.length} change(s), current to edited`}
                </div>
                <div className='fs-0dot875'>
                  {changes.slice(0, 50).map((c) => (
                    <div key={`${c.section}-${c.entry}-${c.cell}-${c.field}`}>
                      {c.label}: {c.field === 'risk_score' ? 'score' : 'level'} {c.from} to {c.to}
                    </div>
                  ))}
                  {changes.length > 50 && <div className='charcoal-grey-text'>and {changes.length - 50} more</div>}
                </div>
              </div>
              <div className='d-flex justify-content-end gap-0dot5 px-1dot25 pb-1'>
                <button
                  type='button'
                  className='btn secondary-btn'
                  disabled={changes.length === 0}
                  onClick={() => setEdited(cloneChart(original))}
                >
                  Discard changes
                </button>
                <button
                  type='button'
                  className='btn primary-btn'
                  disabled={busy || changes.length === 0}
                  onClick={save}
                >
                  Save
                </button>
              </div>
            </>
          </DetailCard>
        )}
      />
    </div>
  );
};

export default CvdChart;
