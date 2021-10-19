export interface ISite {
  name: string;
  _id: string;
}

export interface ISiteState {
  site?: ISite;
}

interface IAction {
  type: string;
}

export type SiteActions = IAction;
