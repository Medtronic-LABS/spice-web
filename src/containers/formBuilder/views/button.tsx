interface IButtonFields {
  viewType: string;
  id: string;
  title: string;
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
  public family?: string;
  public action: string;
  public isNew?: boolean;
  public isNotDefault?: boolean;
  public customizableFields: ICustomizableFields;

  public constructor({
    id,
    title,
    family,
    action,
    customizableFields = {}
  }: Omit<IButtonFields, 'viewType'> & { customizableFields?: Partial<ICustomizableFields> }) {
    this.id = id;
    this.title = title;
    this.family = family;
    this.action = action;
    this.customizableFields = {
      title: false,
      family: false,
      action: false,
      ...customizableFields
    };
  }

  public getJSON = () => {
    const result: Partial<Button> = { ...this };
    delete result.customizableFields;
    delete result.getJSON;
    return result as IButtonFields;
  };
}
