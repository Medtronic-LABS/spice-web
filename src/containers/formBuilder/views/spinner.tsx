import ViewTypeBaseClass, { IBaseFields } from './baseClass';

interface ISpinnerFields extends IBaseFields {
  hint?: string;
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
      visibility: '',
      optionsList: [],
      customizableFields: {
        hint: true,
        visibility: false,
        isEnabled: true,
        isMandatory: true,
        defaultValue: true,
        title: true,
        optionsList: true
      },
      isNew: false,
      isNotDefault: false
    });

  public hint?: string;
  public defaultValue?: string;
  public optionsList?: Array<{ name: string; id: string }>;
  public isNew?: boolean;
  public isNotDefault?: boolean;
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
    this.visibility = initObj.visibility;
    this.customizableFields = {
      optionsList: true,
      isEnabled: true,
      isMandatory: true,
      defaultValue: true,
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
