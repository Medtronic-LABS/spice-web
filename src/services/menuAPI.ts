import axios from 'axios';

export interface IMenuItemEdit {
  name: string;
  displayValue: string;
  labels?: Record<string, string>;
}

export interface IMenuAdmin {
  items: { name: string; displayValue: string }[];
  labelsByCulture?: Record<string, { name: string; displayValue: string }[]>;
  allowedItems: string[];
}

export const getMenu = (roleName: string, countryId: number | null, appType: string) =>
  axios({
    method: 'GET',
    url: `/spice-service/menu/${roleName}`,
    params: { countryId: countryId ?? undefined, appType }
  });

export const putMenu = (data: { roleName: string; countryId: number | null; appType: string; items: IMenuItemEdit[] }) =>
  axios({ method: 'PUT', url: '/spice-service/menu', data });
