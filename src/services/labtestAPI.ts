import axios from 'axios';
import { IFetchLabtest, ILabTestForm } from '../store/labTest/types';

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
