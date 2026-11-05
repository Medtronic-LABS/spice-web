import axios from 'axios';
import {
  ICreateDeviceWhitelistPayload,
  IFetchDeviceWhitelistRequestPayload,
  IUpdateDeviceWhitelistStatusPayload
} from '../store/deviceWhitelist/types';

export const fetchDeviceWhitelist = (params: IFetchDeviceWhitelistRequestPayload) =>
  axios({
    method: 'GET',
    url: '/user-service/user/device-whitelist',
    params
  });

export const createDeviceWhitelist = (payload: ICreateDeviceWhitelistPayload) =>
  axios({
    method: 'POST',
    url: '/user-service/user/device-whitelist',
    data: payload
  });

export const updateDeviceWhitelistStatus = ({ id, active }: IUpdateDeviceWhitelistStatusPayload) =>
  axios({
    method: 'PUT',
    url: `/user-service/user/device-whitelist/${id}`,
    data: { active }
  });
