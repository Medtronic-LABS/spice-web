interface ITextLabelFields {
  viewType: string;
  id: string;
  title: string;
  family: string;
  fieldName: string;
  isNew?: boolean;
  isMandatory?: boolean;
  isEnabled?: boolean;
  visibility?: string;
  isNotDefault?: boolean;
}

type ICustomizableFields = {
  [key in keyof Omit<ITextLabelFields, 'viewType' | 'id' | 'isNew' | 'isNotDefault' | 'family'>]: boolean;
};

export default class TextLabel {
  public static getEmptyData = () =>
    new TextLabel({
      family: 'phq4',
      id: new Date().getTime().toString(),
      title: '',
      fieldName: '',
      customizableFields: {
        title: true,
        isMandatory: true,
        isEnabled: true,
        visibility: true,
        fieldName: true
      },
      isNew: false,
      isNotDefault: false
    });

  public viewType = 'TextLabel';
  public id: string;
  public title: string;
  public family: string;
  public isNew?: boolean;
  public fieldName: string;
  public isMandatory?: boolean;
  public isEnabled?: boolean;
  public visibility?: string;
  public isNotDefault?: boolean;

  public customizableFields: ICustomizableFields;

  public constructor({
    id,
    title,
    family,
    isMandatory,
    isEnabled,
    visibility,
    fieldName,
    customizableFields = {}
  }: Omit<ITextLabelFields, 'viewType'> & {
    customizableFields?: Partial<ICustomizableFields>;
  }) {
    this.id = id;
    this.title = title;
    this.family = family;
    this.isMandatory = isMandatory;
    this.isEnabled = isEnabled;
    this.visibility = visibility;
    this.fieldName = fieldName;
    this.customizableFields = {
      title: true,
      fieldName: this.isNew as boolean,
      isMandatory: true,
      isEnabled: true,
      visibility: true,
      ...customizableFields
    };
  }

  public getJSON = () => {
    const result: Partial<TextLabel> = { ...this };
    delete result.customizableFields;
    delete result.getJSON;
    delete result.isNew;
    result.fieldName = (result.fieldName as any)?.label ? (result.fieldName as any).label : result.fieldName;
    return result as ITextLabelFields;
  };
}
