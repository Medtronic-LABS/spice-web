export interface IOperatingUnit {
  name: string;
  _id: string;
}

export interface IOperatingUnitSummary {
  _id: string;
  name: string;
  sitecount: number;
  groupcount: number;
}

export interface IOperatingUnitState {
  operatingUnit?: IOperatingUnit;
  operatingUnitList: IOperatingUnitSummary[];
  total: number;
  loading: boolean;
}

interface IAction {
  type: string;
}

export type OperatingUnitActions = IAction;
