import axios from 'axios';

export interface IMetaValue {
  id: number;
  category: string;
  name: string;
  value: string;
  displayOrder: number | null;
  active: boolean;
  displayValues?: Record<string, string> | null;
}

export interface IMetaCategory {
  category: string;
  total: number;
  active: number;
}

export interface IMetaValueEdit {
  category?: string;
  value?: string;
  name: string;
  displayOrder?: number | null;
  active?: boolean;
  displayValues?: Record<string, string>;
}

export const getCategories = () => axios({ method: 'GET', url: '/spice-service/meta-values/categories' });

export const getValues = (category: string) =>
  axios({ method: 'GET', url: '/spice-service/meta-values', params: { category } });

export const addValue = (data: IMetaValueEdit) => axios({ method: 'POST', url: '/spice-service/meta-values', data });

export const editValue = (id: number, data: IMetaValueEdit) =>
  axios({ method: 'PUT', url: `/spice-service/meta-values/${id}`, data });

// Symptoms: only the label and order can be changed (the server logic matches on the symptom name).
export const getSymptomTypes = () => axios({ method: 'GET', url: '/spice-service/symptom-values/types' });

export const getSymptoms = (type: string) =>
  axios({ method: 'GET', url: '/spice-service/symptom-values', params: { type } });

export const editSymptom = (id: number, data: Pick<IMetaValueEdit, 'displayOrder' | 'displayValues'>) =>
  axios({ method: 'PUT', url: `/spice-service/symptom-values/${id}`, data });
