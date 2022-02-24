import axios from 'axios';
import { IFetchLabtest, ILabTest, ILabTestForm } from '../store/labTest/types';

export const fetchLabTest = (data: IFetchLabtest) =>
  axios({
    method: 'POST',
    url: '/labtest/list',
    data
  });

export const addLabTest = (data: ILabTestForm[]) =>
  axios({
    method: 'POST',
    url: '/labtest/create',
    data
  });

export const updateLabTest = (data: ILabTest) =>
  axios({
    method: 'POST',
    url: '/labtest/update',
    data
  });

export const deleteLabtest = (data: { tenant_id: string; _id: string }) =>
  axios({
    method: 'POST',
    url: '/labtest/remove',
    data
  });

export const validateLabTest = (data: { name: string; tenant_id: string; country: string }) =>
  axios({
    method: 'POST',
    url: 'labtest/validation',
    data
  });
