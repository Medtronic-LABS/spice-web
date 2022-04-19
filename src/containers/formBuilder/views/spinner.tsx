import ViewTypeBaseClass, { IBaseFields } from './baseClass';

interface ISpinnerFields extends IBaseFields {
  hint?: string;
  orientation?: number;
  visibility?: string;
  defaultValue?: string;
  isNew?: boolean;
  isNotDefault?: boolean;
  optionsList?: Array<{ name: string; id: string }>;
}

type ICustomizableFields = {
  [key in keyof Omit<ISpinnerFields, 'viewType' | 'id' | 'isNew' | 'isNotDefault'>]: boolean;
};

export class Spinner extends ViewTypeBaseClass {
  public static getEmptyData = () =>
    new Spinner({
      id: new Date().getTime().toString(),
      hint: '',
      title: '',
      family: '',
      orientation: 0,
      visibility: '',
      optionsList: [],
      customizableFields: {
        hint: true,
        isEnabled: true,
        isMandatory: true,
        defaultValue: true,
        title: true,
        optionsList: true,
        orientation: true
      },
      isNew: false,
      isNotDefault: false
    });

  public hint?: string;
  public defaultValue?: string;
  public optionsList?: Array<{ name: string; id: string }>;
  public isNew?: boolean;
  public isNotDefault?: boolean;
  public orientation?: number;
  public visibility?: string;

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
    this.customizableFields = {
      optionsList: true,
      isEnabled: true,
      isMandatory: true,
      defaultValue: true,
      orientation: true,
      visibility: true,
      title: true,
      ...initObj.customizableFields
    };
    this.isNew = false;
    this.isNotDefault = initObj.isNotDefault || false;
  }

  public getJSON = () => {
    const result: Partial<Spinner> = { ...this };
    delete result.customizableFields;
    delete result.getJSON;
    return result as ISpinnerFields;
  };
}
