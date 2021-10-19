export interface IAccount {
  name: string;
  _id: string;
}

export interface IAccountState {
  account?: IAccount;
}

interface IAction {
  type: string;
}

export type AccountActions = IAction;
