import {
  FETCH_TODO_REQUEST,
  FETCH_TODO_FAILURE,
  FETCH_TODO_SUCCESS
} from './actionTypes';
import {
  IFetchTodoRequest,
  IFetchTodoSuccess,
  IFetchTodoSuccessPayload,
  IFetchTodoFailure,
  IFetchTodoFailurePayload
} from './types';

export const fetchTodoRequest = (): IFetchTodoRequest => ({
  type: FETCH_TODO_REQUEST
});

export const fetchTodoSuccess = (
  payload: IFetchTodoSuccessPayload
): IFetchTodoSuccess => ({
  type: FETCH_TODO_SUCCESS,
  payload
});

export const fetchTodoFailure = (
  payload: IFetchTodoFailurePayload
): IFetchTodoFailure => ({
  type: FETCH_TODO_FAILURE,
  payload
});
