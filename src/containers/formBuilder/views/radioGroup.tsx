import ViewTypeBaseClass, { IBaseFields } from './baseClass';

interface IRadioGroupFields extends IBaseFields {
  orientation: number;
  visibility?: string;
  defaultValue?: string;
  optionsList: Array<{ name: string; id: string }>;
  isNew?: boolean;
  isNotDefault?: boolean;
}

type ICustomizableFields = {
  [key in keyof Omit<IRadioGroupFields, 'viewType' | 'id' | 'isNew' | 'isNotDefault'>]: boolean;
};

export default class RadioGroup extends ViewTypeBaseClass {
  public static getEmptyData = () =>
    new RadioGroup({
      id: new Date().getTime().toString(),
      family: 'glucose_log',
      title: '',
      orientation: 0,
      visibility: '',
      optionsList: [],
      customizableFields: {
        orientation: true,
        visibility: false,
        title: true,
        isEnabled: true,
        isMandatory: true,
        defaultValue: true,
        optionsList: true
      },
      isNew: false,
      isNotDefault: false
    });

  public defaultValue?: string;
  public optionsList?: Array<{ name: string; id: string }>;
  public orientation: number;
  public visibility?: string;

  public customizableFields: ICustomizableFields;
  public isNew?: boolean;
  public isNotDefault?: boolean;

  public constructor(
    initObj: Omit<IRadioGroupFields, 'viewType'> & { customizableFields: Partial<ICustomizableFields> }
  ) {
    super({ ...initObj, viewType: 'RadioGroup' });
    this.defaultValue = initObj.defaultValue;
    this.optionsList = initObj.optionsList;
    this.orientation = initObj.orientation;
    this.visibility = initObj.visibility;
    this.isNotDefault = initObj.isNotDefault;
    this.customizableFields = {
      title: true,
      isMandatory: true,
      defaultValue: true,
      optionsList: true,
      orientation: true,
      visibility: false,
      ...initObj.customizableFields
    };
  }

  public getJSON = () => {
    const result: Partial<RadioGroup> = { ...this };
    delete result.customizableFields;
    delete result.getJSON;
    return result;
  };
}
