import ViewTypeBaseClass, { IBaseFields } from './baseClass';

interface ISpinnerFields extends IBaseFields {
  hint?: string;
  orientation?: number;
  visibility?: string;
  dependentID?: string;
  defaultValue?: string;
  isNew?: boolean;
  optionsList?: Array<{ name: string; id: string }>;
}

type ICustomizableFields = { [key in keyof Omit<ISpinnerFields, 'viewType' | 'id' | 'isNew'>]: boolean };

export class Spinner extends ViewTypeBaseClass {
  public static getEmptyData = () =>
    new Spinner({
      id: new Date().getTime().toString(),
      hint: '',
      title: '',
      family: '',
      orientation: 0,
      visibility: '',
      dependentID: '',
      optionsList: [],
      customizableFields: {
        hint: true,
        isSummary: true,
        isEnabled: true,
        isMandatory: true,
        defaultValue: true,
        title: true,
        optionsList: true,
        orientation: true,
        dependentID: true
      },
      isNew: false
    });

  public hint?: string;
  public defaultValue?: string;
  public optionsList?: Array<{ name: string; id: string }>;
  public isNew?: boolean;
  public orientation?: number;
  public visibility?: string;
  public dependentID?: string;

  public customizableFields: ICustomizableFields;

  public constructor(
    initObj: Omit<ISpinnerFields, 'viewType'> & {
      customizableFields?: Partial<ICustomizableFields>;
    }
  ) {
    super({ ...initObj, viewType: 'Spinner' });
    this.hint = initObj.hint;
    this.defaultValue = initObj.defaultValue;
    this.optionsList = initObj.optionsList;
    this.orientation = initObj.orientation;
    this.visibility = initObj.visibility;
    this.dependentID = initObj.dependentID;
    this.customizableFields = {
      optionsList: false,
      isSummary: false,
      isEnabled: false,
      isMandatory: false,
      defaultValue: false,
      orientation: false,
      visibility: false,
      dependentID: false,
      title: false,
      ...initObj.customizableFields
    };
    this.isNew = false;
  }

  public getJSON = () => {
    const result: Partial<Spinner> = { ...this };
    delete result.customizableFields;
    delete result.getJSON;
    return result as ISpinnerFields;
  };
}
