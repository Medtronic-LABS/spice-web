interface ICardViewFields {
  viewType: string;
  id: string;
  title: string;
}

type ICustomizableFields = { [key in keyof Omit<ICardViewFields, 'viewType' | 'id'>]: boolean };

export default class CardView {
  public static getEmptyData = () =>
    new CardView({
      id: new Date().getTime().toString(),
      title: '',
      customizableFields: {
        title: true
      }
    });

  public viewType = 'CardView';
  public id: string;
  public title: string;

  public customizableFields: ICustomizableFields;

  public constructor({
    id,
    title,
    customizableFields
  }: Omit<ICardViewFields, 'viewType'> & {
    renderStyle?: number;
    customizableFields?: Partial<ICustomizableFields>;
  }) {
    this.id = id;
    this.title = title;
    this.customizableFields = {
      title: false,
      ...customizableFields
    };
  }

  public getJSON = () => {
    const result: Partial<CardView> = { ...this };
    delete result.getJSON;
    delete result.customizableFields;
    return result as ICardViewFields;
  };
}
