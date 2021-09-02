import {
  FETCH_TODO_REQUEST,
  FETCH_TODO_SUCCESS,
  FETCH_TODO_FAILURE
} from './actionTypes';

export interface ITodo {
  userId: number;
  id: number;
  title: string;
  completed: boolean;
}

export interface ITodoState {
  pending: boolean;
  todos: ITodo[];
  error: string | null;
}

export interface IFetchTodoSuccessPayload {
  todos: ITodo[];
}

export interface IFetchTodoFailurePayload {
  error: string;
}

export interface IFetchTodoRequest {
  type: typeof FETCH_TODO_REQUEST;
}

export interface IFetchTodoSuccess {
  type: typeof FETCH_TODO_SUCCESS;
  payload: IFetchTodoSuccessPayload;
}

export interface IFetchTodoFailure {
  type: typeof FETCH_TODO_FAILURE;
  payload: IFetchTodoFailurePayload;
}

export type TodoActions =
  | IFetchTodoRequest
  | IFetchTodoSuccess
  | IFetchTodoFailure;
