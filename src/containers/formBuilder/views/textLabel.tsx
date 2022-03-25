interface ITextLabelFields {
  viewType: string;
  id: string;
  title: string;
  family: string;
  isNew?: boolean;
}

type ICustomizableFields = { [key in keyof Omit<ITextLabelFields, 'viewType' | 'id' | 'isNew' | 'family'>]: boolean };

export default class TextLabel {
  public static getEmptyData = () =>
    new TextLabel({
      family: 'phq4',
      id: new Date().getTime().toString(),
      title: '',
      customizableFields: {
        title: true
      },
      isNew: false
    });

  public viewType = 'TextLabel';
  public id: string;
  public title: string;
  public family: string;
  public isNew?: boolean;

  public customizableFields: ICustomizableFields;

  public constructor({
    id,
    title,
    family,
    customizableFields = {}
  }: Omit<ITextLabelFields, 'viewType'> & {
    customizableFields?: Partial<ICustomizableFields>;
  }) {
    this.id = id;
    this.title = title;
    this.family = family;
    this.customizableFields = {
      title: false,
      ...customizableFields
    };
  }

  public getJSON = () => {
    const result: Partial<TextLabel> = { ...this };
    delete result.customizableFields;
    delete result.getJSON;
    return result as ITextLabelFields;
  };
}
