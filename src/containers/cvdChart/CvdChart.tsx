import { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';

import APPCONSTANTS from '../../constants/appConstants';
import { getCvdCharts, ICvdChart, ICvdChartRow, saveCvdChart } from '../../services/cvdChartAPI';
import { roleSelector } from '../../store/user/selectors';
import toastCenter, { getErrorToastArgs } from '../../utils/toastCenter';
import { bandsOf, cellIndex, changesBetween, cloneChart, entryLabel, Field, levelsOf, setCell } from './chartRows';

/**
 * The heart-disease (CVD) risk chart the app uses to turn age, gender, smoking, BMI and blood pressure into a score
 * (UHIS-3415). A Super Admin can change the score and the risk level in a cell. The age, BMI and blood pressure bands
 * cannot be changed here, nor which cells exist: the app reads that shape. The rules that combine the readings stay in
 * code. The server checks the chart and its message is shown on a rejected save. A save reaches handsets the next time
 * they sync.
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

  return (
    <div className='row g-0dot625' data-testid='cvd-chart'>
      <div className='col-12'>
        <p className='text-muted'>
          The score and risk level the app shows for each combination of age, gender, smoking, BMI and systolic blood
          pressure. You can change the score (0 to 100) and the risk level in a cell. The age, BMI and blood pressure
          bands cannot be changed here. A change reaches a handset the next time it syncs.
        </p>
        {rows.length > 1 && (
          <div className='mb-2' style={{ maxWidth: 320 }}>
            <label htmlFor='cvd-row'>Chart</label>
            <select
              id='cvd-row'
              className='form-select'
              value={rowId ?? ''}
              onChange={(e) => load(rows, Number(e.target.value))}
            >
              {rows.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.countryId === null ? `Chart ${r.id} (all countries)` : `Chart ${r.id} (country ${r.countryId})`}
                </option>
              ))}
            </select>
          </div>
        )}
        <div className='mb-2' style={{ maxWidth: 360 }}>
          <label htmlFor='cvd-entry'>Age, gender and smoking</label>
          <select
            id='cvd-entry'
            className='form-select'
            value={entry}
            onChange={(e) => setEntry(Number(e.target.value))}
          >
            {entries.map((en, i) => (
              <option key={entryLabel(en)} value={i}>
                {entryLabel(en)}
              </option>
            ))}
          </select>
        </div>
        <div className='table-responsive'>
          <table className='table table-bordered align-middle'>
            <thead>
              <tr>
                <th>Systolic BP \ BMI</th>
                {bmis.map((bmi) => (
                  <th key={bmi}>{bmi}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sbps.map((sbp) => (
                <tr key={sbp}>
                  <th>{sbp}</th>
                  {bmis.map((bmi) => {
                    const cell = cellIndex(current, bmi, sbp);
                    if (cell < 0) {
                      return <td key={bmi}>-</td>;
                    }
                    const value = current.risk_factors[cell];
                    return (
                      <td key={bmi} data-testid='cvd-cell'>
                        <input
                          aria-label={`Score for BMI ${bmi}, SBP ${sbp}`}
                          className={`form-control mb-1 ${changed(cell, 'risk_score') ? 'border-warning' : ''}`}
                          inputMode='numeric'
                          value={String(value.risk_score ?? '')}
                          onChange={(e) => edit(cell, 'risk_score', e.target.value)}
                        />
                        <select
                          aria-label={`Risk level for BMI ${bmi}, SBP ${sbp}`}
                          className={`form-select ${changed(cell, 'risk_level') ? 'border-warning' : ''}`}
                          value={value.risk_level}
                          onChange={(e) => edit(cell, 'risk_level', e.target.value)}
                        >
                          {levels.map((level) => (
                            <option key={level} value={level}>
                              {level}
                            </option>
                          ))}
                        </select>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className='mb-2' data-testid='cvd-changes'>
          <div className='fw-bold'>
            {changes.length === 0 ? 'No changes' : `${changes.length} change(s), current to edited`}
          </div>
          {changes.slice(0, 50).map((c) => (
            <div key={`${c.section}-${c.entry}-${c.cell}-${c.field}`}>
              {c.label}: {c.field === 'risk_score' ? 'score' : 'level'} {c.from} to {c.to}
            </div>
          ))}
          {changes.length > 50 && <div className='text-muted'>and {changes.length - 50} more</div>}
        </div>
        <button
          type='button'
          className='btn btn-link ps-0'
          disabled={changes.length === 0}
          onClick={() => setEdited(cloneChart(original))}
        >
          Discard changes
        </button>
        <button type='button' className='btn btn-primary' disabled={busy || changes.length === 0} onClick={save}>
          Save
        </button>
      </div>
    </div>
  );
};

export default CvdChart;
