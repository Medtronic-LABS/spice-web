import { CallEffect, PutEffect } from 'redux-saga/effects';
import { AxiosResponse } from 'axios';

export interface IActionProps {
  type: string;
  [key: string]: any;
}

/**
 * Type of generator function.
 * Generator<WhatYouYield, WhatYouReturn, WhatYouAccept>
 */
export type GeneratorFunction = Generator<
CallEffect<AxiosResponse<any>>
| PutEffect<{ type: any; response: string; }>
| PutEffect<{ type: any; [key: string]: any; }>, void, IActionProps>;

interface ISearch {
  field: string;
  value: string;
}


export interface IRequestQuery {
  pageNo?: number;
  limit?: number | string | null;
  sortField?: string;
  sortOrder?: number;
  search?: ISearch[];
  filters?: string;
  skip?: number;
  coreFilters?: { field: string, value: string[]};
}

