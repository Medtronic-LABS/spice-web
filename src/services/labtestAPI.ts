import axios from 'axios';
import {
  IFetchLabtest,
  ILabTest,
  ILabTestCreateReqPayload,
  ISaveUpdateLabResultRangesRequestPayload
} from '../store/labTest/types';
import { constructUrl } from '../utils/constructURL';

export const fetchLabTest = (data: IFetchLabtest) =>
  axios({
    method: 'POST',
    url: '/admin-service/labtest/list',
    data
  });

export const fetchLabTestbyId = (data: { tenantId: string; id: string }) =>
  axios({
    method: 'POST',
    url: '/admin-service/labtest/details',
    data
  });

export const addLabTest = (data: ILabTestCreateReqPayload) =>
  axios({
    method: 'POST',
    url: '/admin-service/labtest',
    data
  });

export const updateLabTest = (data: ILabTest) =>
  axios({
    method: 'PATCH',
    url: '/admin-service/labtest',
    data
  });

export const deleteLabtest = (data: { id: number }) =>
  axios({
    method: 'DELETE',
    url: '/admin-service/labtest/remove',
    data
  });

export const fetchLabTestRange = (data: { tenantId: string; labtestResultId: string }) =>
  axios({
    method: 'GET',
    url: `/admin-service/labTestResultRanges/${data.labtestResultId}`,
    data
  });

export const deleteLabTestRange = (data: { tenantId: string; id: string }) =>
  axios({
    method: 'POST',
    url: '/labtest-result-range/remove',
    data
  });

export const validateLabTest = (data: { name: string; tenant_id: string; country: string }) =>
  axios({
    method: 'POST',
    url: 'labtest/validation',
    data
  });

export const fetchUnitList = () =>
  axios({
    method: 'GET',
    url: '/spice-service/unit'
  });

export const saveUpdateLabTestResultRanges = (data: ISaveUpdateLabResultRangesRequestPayload, isUpdate: boolean) =>
  axios({
    method: 'POST',
    url: `labtest-result-range/${isUpdate ? 'update' : 'create'}`,
    data
  });
