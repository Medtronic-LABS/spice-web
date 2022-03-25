import ViewTypeBaseClass, { IBaseFields } from './baseClass';

interface IRadioGroupFields extends IBaseFields {
  orientation: number;
  defaultValue?: string;
  optionsList: Array<{ name: string; id: string }>;
  isNew?: boolean;
}

type ICustomizableFields = { [key in keyof Omit<IRadioGroupFields, 'viewType' | 'id' | 'isNew'>]: boolean };

export default class RadioGroup extends ViewTypeBaseClass {
  public static getEmptyData = () =>
    new RadioGroup({
      id: new Date().getTime().toString(),
      family: 'glucose_log',
      title: '',
      orientation: 0,
      optionsList: [],
      customizableFields: {
        orientation: true,
        title: true,
        isSummary: true,
        isEnabled: true,
        isMandatory: true,
        defaultValue: true,
        optionsList: true
      },
      isNew: false
    });

  public defaultValue?: string;
  public optionsList?: Array<{ name: string; id: string }>;
  public orientation: number;

  public customizableFields: ICustomizableFields;
  public isNew?: boolean;

  public constructor(
    initObj: Omit<IRadioGroupFields, 'viewType'> & { customizableFields: Partial<ICustomizableFields> }
  ) {
    super({ ...initObj, viewType: 'RadioGroup' });
    this.defaultValue = initObj.defaultValue;
    this.optionsList = initObj.optionsList;
    this.orientation = initObj.orientation;
    this.customizableFields = {
      title: false,
      isSummary: false,
      isMandatory: false,
      defaultValue: false,
      optionsList: false,
      orientation: false,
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
