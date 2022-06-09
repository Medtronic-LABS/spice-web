import APPCONSTANTS from '../../../constants/appConstants';
import ViewTypeBaseClass, { IBaseFields } from './baseClass';

interface IBpFields extends IBaseFields {
  maxLength?: number;
  maxValue?: number;
  minValue?: number;
  pulseMaxValue?: number;
  pulseMinValue?: number;
  instructions?: string[];
  totalCount?: number;
  isNew?: boolean;
  errorMessage?: string;
  isNotDefault?: boolean;
}

type ICustomizableFields = { [key in keyof Omit<IBpFields, 'viewType' | 'id' | 'isNew' | 'isNotDefault'>]: boolean };

export default class BP extends ViewTypeBaseClass {
  public static getEmptyData = () =>
    new BP({
      id: new Date().getTime().toString(),
      title: '',
      fieldName: '',
      family: 'bp_log',
      errorMessage: '',
      isMandatory: true,
      totalCount: 2,
      isNew: false,
      isNotDefault: false,
      isEnabled: true,
      visibility: APPCONSTANTS.VALIDITY_OPTIONS.visible.key,
      customizableFields: {
        title: true,
        fieldName: true,
        isMandatory: true,
        instructions: true,
        totalCount: true,
        errorMessage: true,
        minValue: true,
        maxValue: true,
        pulseMinValue: true,
        pulseMaxValue: true,
        isEnabled: true,
        visibility: true
      }
    });

  public maxLength: number;
  public maxValue?: number;
  public minValue?: number;
  public pulseMaxValue?: number;
  public pulseMinValue?: number;
  public instructions?: string[];
  public totalCount?: number;
  public errorMessage?: string;

  public customizableFields: ICustomizableFields;
  public isNew?: boolean;
  public isNotDefault?: boolean;
  public isEnabled: boolean;
  public visibility: string;

  public constructor(initObj: Omit<IBpFields, 'viewType'> & { customizableFields: Partial<ICustomizableFields> }) {
    super({ ...initObj, viewType: 'BP' });
    this.maxLength = initObj.maxLength || 3;
    this.maxValue = initObj.maxValue;
    this.minValue = initObj.minValue;
    this.pulseMinValue = initObj.pulseMinValue;
    this.pulseMaxValue = initObj.pulseMaxValue;
    this.instructions = initObj.instructions;
    this.isNotDefault = initObj.isNotDefault;
    this.totalCount = initObj.totalCount || 2;
    this.errorMessage = initObj.errorMessage || '';
    this.isEnabled = initObj.isEnabled || true;
    this.visibility = initObj.visibility || APPCONSTANTS.VALIDITY_OPTIONS.visible.key;
    this.customizableFields = {
      fieldName: this.isNew as boolean,
      title: true,
      isMandatory: true,
      errorMessage: true,
      instructions: true,
      minValue: true,
      maxValue: true,
      pulseMinValue: true,
      pulseMaxValue: true,
      totalCount: true,
      isEnabled: false,
      visibility: false,
      ...initObj.customizableFields
    };
  }

  public getJSON = () => {
    const result: Partial<BP> = { ...this };
    delete result.customizableFields;
    delete result.getJSON;
    delete result.isNew;
    result.fieldName = (result.fieldName as any)?.label ? (result.fieldName as any).label : result.fieldName;
    if (result.minValue) {
      result.minValue = Number(result.minValue);
    }
    if (result.maxValue) {
      result.maxValue = Number(result.maxValue);
    }
    return result as IBpFields;
  };
}
