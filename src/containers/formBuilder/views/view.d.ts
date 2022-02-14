import Age from './age';
import BP from './bp';
import Button from './button';
import CardView from './cardView';
import EditText from './editText';
import MentalHealthView from './mentalHealthView';
import RadioGroup from './radioGroup';
import { Spinner } from './spinner';
import TextLabel from './textLabel';
import TimeView from './timeView';

export type IViewType =
  | Age
  | BP
  | Button
  | CardView
  | EditText
  | MentalHealthView
  | RadioGroup
  | Spinner
  | TextLabel
  | TimeView;

export type IFieldViews = Age | BP | Button | EditText | MentalHealthView | RadioGroup | Spinner | TextLabel | TimeView;

export type ViewsWithOptionsList = RadioGroup | MentalHealthView | Spinner;

export type CustomizableFieldsKey = keyof (Age['customizableFields'] &
  BP['customizableFields'] &
  Button['customizableFields'] &
  CardView['customizableFields'] &
  EditText['customizableFields'] &
  MentalHealthView['customizableFields'] &
  RadioGroup['customizableFields'] &
  Spinner['customizableFields'] &
  TextLabel['customizableFields'] &
  TimeView['customizableFields']);
