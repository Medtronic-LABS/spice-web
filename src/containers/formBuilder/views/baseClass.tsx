import APPCONSTANTS from '../../../constants/appConstants';

interface IEnableOnLeangthGreaterThan {
  lengthGreaterThan: number;
  targetId: string;
  enabled: boolean;
}

interface IVisibleOnEqual {
  eq: string;
  targetId: string;
  visibility: string;
}

interface IEnableOnEqual {
  eq: string;
  targetId: string;
  enabled: boolean;
}

export type ICondition = IEnableOnLeangthGreaterThan | IEnableOnEqual | IVisibleOnEqual;

export interface IBaseFields {
  id: string;
  viewType: string;
  title: string;
  fieldName: string;
  family?: string;
  isSummary?: boolean;
  isEnabled?: boolean;
  visibility: string;
  isMandatory?: boolean;
  condition?: ICondition[];
  dependentID?: string;
  isNeededDefault?: string;
  localDataCache?: string;
  totalCount?: number;
}

/**
 * This class containns all the non optional field properties
 */
export default class ViewTypeBaseClass {
  public id: string;
  public viewType: string;
  public title: string;
  public fieldName: string;
  public family?: string;
  public isSummary?: boolean;
  public isMandatory: boolean;
  public isEnabled: boolean;
  public visibility: string;
  public condition?: ICondition[];
  public localDataCache?: string;
  public dependentID?: string;
  public isNeededDefault?: string;

  constructor({
    id,
    viewType,
    fieldName,
    title,
    family,
    isSummary = false,
    isMandatory = false,
    isEnabled = true,
    visibility = APPCONSTANTS.VALIDITY_OPTIONS.visible.key,
    condition,
    localDataCache,
    dependentID,
    isNeededDefault
  }: IBaseFields) {
    this.id = id;
    this.viewType = viewType;
    this.title = title;
    this.fieldName = fieldName;
    this.family = family;
    this.isSummary = isSummary;
    this.isMandatory = isMandatory;
    this.isEnabled = isEnabled;
    this.visibility = visibility;
    this.condition = condition;
    this.dependentID = dependentID;
    this.isNeededDefault = isNeededDefault;
    this.localDataCache = localDataCache;
  }
}
