import axios from 'axios';
import { IDeleteMedicationRequestPayload, IMedicationPayload } from '../store/medication/types';
import { constructUrl } from '../utils/constructURL';

export const getMedicationList = (
  skip: number,
  limit: number | null,
  tenantId: string,
  countryId: string,
  search?: string
) =>
  axios({
    url: '/medication/list',
    method: 'POST',
    data: {
      tenant_id: tenantId,
      country: countryId,
      limit,
      skip,
      sortField: 'medication',
      sortOrder: 1,
      ...(search ? { searchTerm: search } : {})
    }
  });

export const getMedicationClassifications = (countryId: string) =>
  axios({
    method: 'GET',
    url: constructUrl({
      resource: '/forms/countryclassification',
      query: {
        limit: 'all',
        sortField: 'name',
        sortOrder: 1,
        filters: `paginate=false&country=${countryId}`
      }
    })
  });

export const getMedicationBrands = (countryId: string, classificationId: string) =>
  axios({
    method: 'GET',
    url: constructUrl({
      resource: '/forms/classificationbrand',
      query: {
        limit: 'all',
        sortField: 'name',
        sortOrder: 1,
        filters: `paginate=false&classification=${classificationId}&country=${countryId}`
      }
    })
  });

export const getMedicationDosageForm = () =>
  axios({
    method: 'GET',
    url: constructUrl({
      resource: '/forms/dosageform',
      query: { limit: 'all', sortField: 'name', sortOrder: 1, filters: `paginate=false` }
    })
  });

export const getMedicationDosageUnits = () =>
  axios({
    method: 'GET',
    url: constructUrl({
      resource: '/forms/dosageunit',
      query: { limit: 'all', sortField: 'name', sortOrder: 1, filters: `paginate=false` }
    })
  });

export const createMedication = (data: IMedicationPayload) =>
  axios({
    method: 'POST',
    url: '/medication/create',
    data
  });

export const updateMedication = (data: IMedicationPayload) =>
  axios({
    method: 'POST',
    url: '/medication/update',
    data
  });

export const validateMedication = (data: IMedicationPayload) =>
  axios({
    method: 'POST',
    url: '/medication/validation',
    data
  });

export const deleteMedication = (data: IDeleteMedicationRequestPayload) =>
  axios({
    method: 'POST',
    url: '/medication/remove',
    data
  });
