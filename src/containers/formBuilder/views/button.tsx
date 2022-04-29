interface IButtonFields {
  viewType: string;
  id: string;
  title: string;
  fieldName: string;
  family?: string;
  action: string;
}

type ICustomizableFields = {
  [key in keyof Omit<IButtonFields, 'viewType' | 'id' | 'isNotDefault' | 'isNew'>]: boolean;
};

export default class Button {
  public viewType = 'Button';
  public id: string;
  public title: string;
  public fieldName: string;
  public family?: string;
  public action: string;
  public isNew?: boolean;
  public isNotDefault?: boolean;
  public customizableFields: ICustomizableFields;

  public constructor({
    id,
    title,
    fieldName,
    family,
    action,
    customizableFields = {}
  }: Omit<IButtonFields, 'viewType'> & { customizableFields?: Partial<ICustomizableFields> }) {
    this.id = id;
    this.title = title;
    this.fieldName = fieldName;
    this.family = family;
    this.action = action;
    this.customizableFields = {
      title: false,
      fieldName: false,
      family: false,
      action: false,
      ...customizableFields
    };
  }

  public getJSON = () => {
    const result: Partial<Button> = { ...this };
    delete result.customizableFields;
    delete result.getJSON;
    delete result.isNew;
    result.fieldName = (result.fieldName as any)?.label ? (result.fieldName as any).label : result.fieldName;
    return result as IButtonFields;
  };
}
