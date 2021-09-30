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
