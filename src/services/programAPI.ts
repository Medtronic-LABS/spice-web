import axios from 'axios';

export const fetchProgramList = () =>
  axios({
    method: 'POST',
    url: '/program/list'
  });
