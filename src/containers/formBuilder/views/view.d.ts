import Age from './age';
import BP from './bp';
import Button from './button';
import CardView from './cardView';
import EditText from './editText';
import Height from './height';
import MentalHealthView from './mentalHealthView';
import RadioGroup from './radioGroup';
import { Spinner } from './spinner';
import TextLabel from './textLabel';
import TimeView from './timeView';

export type IViewType =
  | Age
  | Height
  | BP
  | Button
  | CardView
  | EditText
  | MentalHealthView
  | RadioGroup
  | Spinner
  | TextLabel
  | TimeView;

export type IFieldViews =
  | Age
  | Height
  | BP
  | Button
  | EditText
  | MentalHealthView
  | RadioGroup
  | Spinner
  | TextLabel
  | TimeView;

export type ViewsWithOptionsList = RadioGroup | MentalHealthView | Spinner;

export type CustomizableFieldsKey = keyof (Age['customizableFields'] &
  Height['customizableFields'] &
  BP['customizableFields'] &
  Button['customizableFields'] &
  CardView['customizableFields'] &
  EditText['customizableFields'] &
  MentalHealthView['customizableFields'] &
  RadioGroup['customizableFields'] &
  Spinner['customizableFields'] &
  TextLabel['customizableFields'] &
  TimeView['customizableFields']);
