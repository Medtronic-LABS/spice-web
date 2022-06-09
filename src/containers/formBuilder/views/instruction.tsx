import APPCONSTANTS from '../../../constants/appConstants';
import ViewTypeBaseClass, { IBaseFields } from './baseClass';

interface IInstructionFields extends IBaseFields {
  inputType?: number;
  instructions: string[];
  isNew?: boolean;
  isNotDefault?: boolean;
}

type ICustomizableFields = {
  [key in keyof Omit<IInstructionFields, 'viewType' | 'id' | 'isNew' | 'isNotDefault'>]: boolean;
};

export default class Instruction extends ViewTypeBaseClass {
  public static getEmptyData = () =>
    new Instruction({
      id: new Date().getTime().toString(),
      isSummary: false,
      title: '',
      fieldName: '',
      family: '',
      instructions: [],
      isEnabled: true,
      visibility: APPCONSTANTS.VALIDITY_OPTIONS.visible.key,
      customizableFields: {
        isMandatory: true,
        instructions: true,
        fieldName: true,
        visibility: true,
        isEnabled: true
      }
    });

  public inputType?: number;
  public defaultValue?: string;
  public isNew?: boolean;
  public isNotDefault: boolean;
  public customizableFields: ICustomizableFields;
  public instructions: string[];
  public isEnabled: boolean;
  public visibility: string;

  public constructor(
    initObj: Omit<IInstructionFields, 'viewType'> & { customizableFields: Partial<ICustomizableFields> }
  ) {
    super({ ...initObj, viewType: 'Instruction' });
    this.inputType = initObj.inputType;
    this.isNotDefault = initObj.isNotDefault as boolean;
    this.isNew = false;
    this.instructions = initObj.instructions || [];
    this.isEnabled = initObj.isEnabled || true;
    this.visibility = initObj.visibility || APPCONSTANTS.VALIDITY_OPTIONS.visible.key;
    this.customizableFields = {
      title: true,
      fieldName: this.isNew as boolean,
      isMandatory: true,
      instructions: true,
      isEnabled: false,
      visibility: false,
      ...initObj.customizableFields
    };
  }

  public getJSON = () => {
    const result: Partial<Instruction> = { ...this };
    delete result.customizableFields;
    delete result.getJSON;
    if (result.inputType === 0) {
      delete result.inputType;
    }
    result.fieldName = (result.fieldName as any)?.label ? (result.fieldName as any).label : result.fieldName;
    delete result.isNew;
    return result as IInstructionFields;
  };
}
