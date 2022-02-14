interface ITextLabelFields {
  viewType: string;
  id: string;
  title: string;
  family: string;
}

type ICustomizableFields = { [key in keyof Omit<ITextLabelFields, 'viewType' | 'id'>]: boolean };

export default class TextLabel {
  public static getEmptyData = () =>
    new TextLabel({
      family: 'healthParticipants',
      id: new Date().getTime().toString(),
      title: '',
      customizableFields: {
        title: true,
        family: true
      }
    });

  public viewType = 'TextLabel';
  public id: string;
  public title: string;
  public family: string;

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
      family: false,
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
