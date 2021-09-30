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

export const forgotPassword = (reqObj: object) => axios({
  method: 'post',
  url: '/user/forgot-password',
  data: reqObj
});
