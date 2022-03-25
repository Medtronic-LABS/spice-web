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
}

type ICustomizableFields = { [key in keyof Omit<IBpFields, 'viewType' | 'id' | 'isNew'>]: boolean };

export default class BP extends ViewTypeBaseClass {
  public static getEmptyData = () =>
    new BP({
      id: new Date().getTime().toString(),
      title: '',
      family: 'bp_log',
      isMandatory: true,
      isSummary: true,
      totalCount: 2,
      isNew: false,
      customizableFields: {
        title: true,
        isSummary: true,
        isMandatory: true,
        maxLength: true,
        instructions: true,
        totalCount: true,
        minValue: true,
        maxValue: true,
        pulseMinValue: true,
        pulseMaxValue: true
      }
    });

  public maxLength: number;
  public maxValue?: number;
  public minValue?: number;
  public pulseMaxValue?: number;
  public pulseMinValue?: number;
  public instructions?: string[];
  public totalCount?: number;

  public customizableFields: ICustomizableFields;
  public isNew?: boolean;

  public constructor(initObj: Omit<IBpFields, 'viewType'> & { customizableFields: Partial<ICustomizableFields> }) {
    super({ ...initObj, viewType: 'BP' });
    this.maxLength = initObj.maxLength || 3;
    this.maxValue = initObj.maxValue;
    this.minValue = initObj.minValue;
    this.pulseMinValue = initObj.pulseMinValue;
    this.pulseMaxValue = initObj.pulseMaxValue;
    this.instructions = initObj.instructions;
    this.totalCount = 2;
    this.customizableFields = {
      title: false,
      isSummary: false,
      isMandatory: false,
      instructions: false,
      minValue: false,
      maxValue: false,
      pulseMinValue: false,
      pulseMaxValue: false,
      totalCount: false,
      ...initObj.customizableFields
    };
  }

  public getJSON = () => {
    const result: Partial<BP> = { ...this };
    delete result.customizableFields;
    delete result.getJSON;
    return result as IBpFields;
  };
}
