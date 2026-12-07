// jest-dom adds custom jest matchers for asserting on DOM nodes.
// allows you to do things like:
// expect(element).toHaveTextContent(/react/i)
// learn more: https://github.com/testing-library/jest-dom
import React from 'react';
import '@testing-library/jest-dom';
import 'jest-canvas-mock';
import { setGlobalDevModeChecks } from 'reselect';
import { TextDecoder, TextEncoder } from 'util';

// Many identity selectors (createSelector(x, v => v)) exist; the dev-mode warning only adds test log noise.
setGlobalDevModeChecks({ identityFunctionCheck: 'never' });

global.React = React;
global.TextEncoder = TextEncoder;
global.TextDecoder = TextDecoder as typeof global.TextDecoder;
