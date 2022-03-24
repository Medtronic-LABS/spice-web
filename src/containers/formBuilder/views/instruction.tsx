import ViewTypeBaseClass, { IBaseFields } from './baseClass';

interface IInstructionFields extends IBaseFields {
  inputType?: number;
  instructions: string[];
}

type ICustomizableFields = { [key in keyof Omit<IInstructionFields, 'viewType' | 'id'>]: boolean };

export default class Instruction extends ViewTypeBaseClass {
  public static getEmptyData = () =>
    new Instruction({
      id: new Date().getTime().toString(),
      isSummary: false,
      title: '',
      family: '',
      customizableFields: {
        isSummary: false,
        isMandatory: true,
        instructions: true
      },
      instructions: []
    });

  public inputType?: number;
  public defaultValue?: string;

  public customizableFields: ICustomizableFields;

  public constructor(
    initObj: Omit<IInstructionFields, 'viewType'> & { customizableFields: Partial<ICustomizableFields> }
  ) {
    super({ ...initObj, viewType: 'Instruction' });
    this.inputType = initObj.inputType;
    this.customizableFields = {
      title: true,
      isSummary: false,
      isMandatory: false,
      family: false,
      instructions: false,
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
    return result as IInstructionFields;
  };
}
