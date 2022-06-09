import APPCONSTANTS from '../../../constants/appConstants';
import ViewTypeBaseClass, { IBaseFields } from './baseClass';

interface ISpinnerFields extends IBaseFields {
  hint?: string;
  visibility: string;
  defaultValue?: string;
  isNew?: boolean;
  isNotDefault?: boolean;
  optionsList?: Array<{ name: string; id: string }>;
  errorMessage?: string;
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
      fieldName: '',
      family: '',
      isEnabled: true,
      visibility: APPCONSTANTS.VALIDITY_OPTIONS.visible.key,
      optionsList: [],
      condition: [],
      customizableFields: {
        hint: true,
        visibility: true,
        isEnabled: true,
        isMandatory: true,
        defaultValue: true,
        title: true,
        fieldName: true,
        optionsList: true,
        condition: true,
        errorMessage: true
      },
      isNew: false,
      isNotDefault: false
    });

  public hint?: string;
  public defaultValue?: string;
  public optionsList?: Array<{ name: string; id: string }>;
  public isNew?: boolean;
  public isNotDefault?: boolean;
  public visibility: string;
  public errorMessage?: string;
  public isEnabled: boolean;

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
    this.errorMessage = initObj.errorMessage || '';
    this.visibility = initObj.visibility || APPCONSTANTS.VALIDITY_OPTIONS.visible.key;
    this.isEnabled = initObj.isEnabled || true;
    this.customizableFields = {
      optionsList: true,
      condition: true,
      title: true,
      errorMessage: true,
      hint: true,
      isMandatory: true,
      visibility: false,
      isEnabled: false,
      defaultValue: true,
      fieldName: this.isNew as boolean,
      ...initObj.customizableFields
    };
    this.isNew = false;
    this.isNotDefault = initObj.isNotDefault || false;
  }

  public getJSON = () => {
    const result: Partial<Spinner> = { ...this };
    delete result.customizableFields;
    delete result.getJSON;
    result.fieldName = (result.fieldName as any)?.label ? (result.fieldName as any).label : result.fieldName;
    result.condition = result.condition?.filter((val) => !!val);
    delete result.isNew;
    return result as ISpinnerFields;
  };
}
