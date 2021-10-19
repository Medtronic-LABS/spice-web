export interface IOperatingUnit {
  name: string;
  _id: string;
}

export interface IOperatingUnitState {
  operatingUnit?: IOperatingUnit;
}

interface IAction {
  type: string;
}

export type OperatingUnitActions = IAction;
