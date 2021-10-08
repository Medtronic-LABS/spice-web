import axios from 'axios';

export const login = (username: string, password: string) =>
  axios({
    method: 'POST',
    url: '/login',
    data: { username, password }
  });

export const logout = () =>
  axios({
    method: 'POST',
    url: '/logout'
  });

export const forgotPassword = (reqObj: object) =>
  axios({
    method: 'post',
    url: '/user/forgot-password',
    data: reqObj
  });

export const resetPasswordReq = (
  data: { email: string; password: string },
  token: string
) =>
  axios({
    method: 'put',
    url: `/user/password-reset/${token}`,
    data: {
      ...data
    }
  });

export const getUsername = (token: string) =>
  axios({
    method: 'get',
    url: `/verify-set-password/${token}`
  });

export const createPassword = (data: { password: string }, id: string) =>
  axios({
    method: 'put',
    url: `/user/set-password/${id}`,
    data: {
      password: data.password
    }
  });

export const fetchTimezoneList = () =>
  axios({
    method: 'GET',
    url: '/forms/timezone?$limit=null'
  });
