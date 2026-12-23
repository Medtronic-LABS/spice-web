import { ICvdChart, ICvdEntry } from '../../services/cvdChartAPI';
import { jsonCopy } from '../../utils/jsonCopy';

// UHIS-3415: helpers for the CVD chart screen. Only a cell's score and risk level can be edited; the bands and the
// cells themselves are the shape the app reads, so they are never changed here.

export type Field = 'risk_score' | 'risk_level';

export interface IChange {
  section: string;
  entry: number;
  cell: number;
  label: string;
  field: Field;
  from: string;
  to: string;
}

const clone = <T>(value: T): T => jsonCopy(value);

export const cloneChart = (chart: ICvdChart): ICvdChart => clone(chart);

/** "Male, 40-44, smoker" */
export const entryLabel = (entry: ICvdEntry): string =>
  `${entry.gender}, ${entry.age}, ${entry.is_smoker ? 'smoker' : 'non-smoker'}`;

/** The values of a band key in the order the chart lists them (first seen), for the rows and columns of the grid. */
export const bandsOf = (entry: ICvdEntry, key: 'bmi' | 'sbp'): string[] =>
  entry.risk_factors.reduce<string[]>((bands, cell) => (bands.includes(cell[key]) ? bands : [...bands, cell[key]]), []);

export const cellIndex = (entry: ICvdEntry, bmi: string, sbp: string): number =>
  entry.risk_factors.findIndex((cell) => cell.bmi === bmi && cell.sbp === sbp);

/** The risk levels the chart already uses; a level cannot be invented here. */
export const levelsOf = (chart: ICvdChart): string[] =>
  Array.from(
    new Set(Object.values(chart).flatMap((entries) => entries.flatMap((e) => e.risk_factors.map((c) => c.risk_level))))
  );

/** The score as typed: blank stays blank (the server rejects it); digits become a number; other text is kept as typed. */
export const toScore = (text: string): number | string => (/^\d+$/.test(text.trim()) ? Number(text.trim()) : text);

/** A copy of the chart with one cell's score or level changed. */
export const setCell = (
  chart: ICvdChart,
  section: string,
  entry: number,
  cell: number,
  field: Field,
  text: string
): ICvdChart => {
  const next = clone(chart);
  const target = next[section][entry].risk_factors[cell];
  if (field === 'risk_score') {
    target.risk_score = toScore(text);
  } else {
    target.risk_level = text;
  }
  return next;
};

type Cell = ICvdEntry['risk_factors'][number];

/** The score and level of one cell that differ between the original and the edited chart. */
const cellChanges = (section: string, entry: ICvdEntry, e: number, c: number, cell: Cell, now: Cell): IChange[] =>
  (['risk_score', 'risk_level'] as Field[])
    .filter((field) => String(cell[field]) !== String(now[field]))
    .map((field) => ({
      section,
      entry: e,
      cell: c,
      label: `${entryLabel(entry)}, BMI ${cell.bmi}, SBP ${cell.sbp}`,
      field,
      from: String(cell[field]),
      to: String(now[field])
    }));

/** Every cell whose score or level differs from the original, for the "current vs edited" list. */
export const changesBetween = (original: ICvdChart, edited: ICvdChart): IChange[] => {
  const out: IChange[] = [];
  Object.keys(original).forEach((section) =>
    original[section].forEach((entry, e) =>
      entry.risk_factors.forEach((cell, c) => {
        const now = edited[section]?.[e]?.risk_factors?.[c];
        if (now) {
          out.push(...cellChanges(section, entry, e, c, cell, now));
        }
      })
    )
  );
  return out;
};
