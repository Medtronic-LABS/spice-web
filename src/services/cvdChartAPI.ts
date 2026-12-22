import axios from 'axios';

/** One cell of the CVD chart: a BMI band by a systolic BP band, with the score and risk level the app shows. */
export interface ICvdCell {
  bmi: string;
  sbp: string;
  risk_level: string;
  risk_score: string | number;
}

/** One age band, gender and smoking status. */
export interface ICvdEntry {
  age: string;
  gender: string;
  is_smoker: boolean;
  risk_factors: ICvdCell[];
}

/** The chart as stored: sections (for example `non_lab`) of entries. */
export type ICvdChart = Record<string, ICvdEntry[]>;

/** A chart row: the app uses the one for the user's country, else the first. */
export interface ICvdChartRow {
  id: number;
  countryId: number | null;
  chart: ICvdChart;
}

export const getCvdCharts = () => axios({ method: 'GET', url: '/spice-service/cvd-chart' });

export const saveCvdChart = (id: number, chart: ICvdChart) =>
  axios({ method: 'PUT', url: `/spice-service/cvd-chart/${id}`, data: { chart } });
