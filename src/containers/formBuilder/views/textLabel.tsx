interface ITextLabelFields {
  viewType: string;
  id: string;
  title: string;
  family: string;
  isNew?: boolean;
  isMandatory?: boolean;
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
      customizableFields: {
        title: true,
        isMandatory: true
      },
      isNew: false,
      isNotDefault: false
    });

  public viewType = 'TextLabel';
  public id: string;
  public title: string;
  public family: string;
  public isNew?: boolean;
  public isMandatory?: boolean;
  public isNotDefault?: boolean;

  public customizableFields: ICustomizableFields;

  public constructor({
    id,
    title,
    family,
    isMandatory,
    customizableFields = {}
  }: Omit<ITextLabelFields, 'viewType'> & {
    customizableFields?: Partial<ICustomizableFields>;
  }) {
    this.id = id;
    this.title = title;
    this.family = family;
    this.isMandatory = isMandatory;
    this.customizableFields = {
      title: true,
      isMandatory: true,
      ...customizableFields
    };
  }

  public getJSON = () => {
    const result: Partial<TextLabel> = { ...this };
    delete result.customizableFields;
    delete result.getJSON;
    delete result.isNew;
    return result as ITextLabelFields;
  };
}
