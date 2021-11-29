import axios from 'axios';
import { IFetchLabtest } from '../store/labTest/types';

export const fetchLabTest = (data: IFetchLabtest) =>
  axios({
    method: 'POST',
    url: '/labtest/list',
    data
  });
