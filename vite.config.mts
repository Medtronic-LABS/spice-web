import fs from 'node:fs';
import path from 'node:path';
import react from '@vitejs/plugin-react';
import svgr from '@svgr/rollup';
import { defineConfig, loadEnv, type ProxyOptions } from 'vite';

const getHttpsConfig = () => {
  if (process.env.HTTPS !== 'true') {
    return false;
  }

  if (process.env.SSL_CRT_FILE && process.env.SSL_KEY_FILE) {
    return {
      cert: fs.readFileSync(path.resolve(process.cwd(), process.env.SSL_CRT_FILE)),
      key: fs.readFileSync(path.resolve(process.cwd(), process.env.SSL_KEY_FILE)),
    };
  }

  return true;
};

const localServicePorts: Record<string, number> = {
  '/admin-service': 8086,
  '/auth-service': 8089,
  '/cql-service': 8094,
  '/fhir-mapper': 8092,
  '/fhir-server': 8091,
  '/notification-service': 8084,
  '/offline-service': 8093,
  '/simple-integration-service': 8095,
  '/spice-service': 8087,
  '/user-service': 8085,
};

const normalizeProxyTarget = (target: string) => {
  const normalizedTarget = new URL(target);

  // Node-based proxies often resolve localhost to ::1 first, which breaks when the local
  // gateway or service only binds IPv4. Keep browser URLs unchanged and normalize only here.
  if (normalizedTarget.hostname === 'localhost') {
    normalizedTarget.hostname = '127.0.0.1';
  }

  return normalizedTarget.toString();
};

const buildLocalComposeProxies = (target: string): Record<string, ProxyOptions> | undefined => {
  const targetUrl = new URL(target);
  const isLocalHost = targetUrl.hostname === 'localhost' || targetUrl.hostname === '127.0.0.1';
  const hasCustomPort = targetUrl.port !== '';
  const hasCustomPath = targetUrl.pathname !== '' && targetUrl.pathname !== '/';

  if (!isLocalHost || hasCustomPort || hasCustomPath) {
    return undefined;
  }

  return Object.entries(localServicePorts).reduce<Record<string, ProxyOptions>>((proxies, [prefix, port]) => {
    proxies[prefix] = {
      target: `${targetUrl.protocol}//127.0.0.1:${port}`,
      changeOrigin: true,
      secure: false,
      rewrite: (requestPath) => requestPath.startsWith(prefix) ? requestPath.slice(prefix.length) || '/' : requestPath,
    };

    return proxies;
  }, {});
};

const buildServiceProxies = (target?: string) => {
  if (!target) {
    return undefined;
  }

  const localComposeProxies = buildLocalComposeProxies(target);

  if (localComposeProxies) {
    return localComposeProxies;
  }

  const proxyConfig: ProxyOptions = {
    target: normalizeProxyTarget(target),
    changeOrigin: true,
    secure: false,
  };

  return {
    '/auth-service': proxyConfig,
    '/user-service': proxyConfig,
    '/spice-service': proxyConfig,
    '/admin-service': proxyConfig,
    '/offline-service': proxyConfig,
    '/notification-service': proxyConfig,
    '/fhir-mapper': proxyConfig,
    '/fhir-server': proxyConfig,
    '/cql-service': proxyConfig,
    '/simple-integration-service': proxyConfig,
  };
};

const getManualChunkName = (id: string) => {
  const normalizedId = id.split(path.sep).join('/');

  if (normalizedId.includes('/node_modules/')) {
    if (
      normalizedId.includes('/node_modules/react/') ||
      normalizedId.includes('/node_modules/react-dom/') ||
      normalizedId.includes('/node_modules/scheduler/')
    ) {
      return 'react-core';
    }

    if (
      normalizedId.includes('/node_modules/react-redux/') ||
      normalizedId.includes('/node_modules/redux/') ||
      normalizedId.includes('/node_modules/redux-saga/') ||
      normalizedId.includes('/node_modules/@reduxjs/toolkit/') ||
      normalizedId.includes('/node_modules/reselect/') ||
      normalizedId.includes('/node_modules/typed-redux-saga/')
    ) {
      return 'state-management';
    }

    if (
      normalizedId.includes('/node_modules/history/') ||
      normalizedId.includes('/node_modules/react-router/') ||
      normalizedId.includes('/node_modules/react-router-dom/')
    ) {
      return 'routing';
    }
  }

  if (normalizedId.includes('/src/services/')) {
    return 'api';
  }

  if (normalizedId.includes('/src/store/user/')) {
    return 'store-user';
  }

  if (
    normalizedId.includes('/src/store/region/') ||
    normalizedId.includes('/src/store/district/') ||
    normalizedId.includes('/src/store/chiefdom/') ||
    normalizedId.includes('/src/store/healthFacility/') ||
    normalizedId.includes('/src/store/branch/')
  ) {
    return 'store-location';
  }

  if (
    normalizedId.includes('/src/store/common/') ||
    normalizedId.includes('/src/store/labTest/') ||
    normalizedId.includes('/src/store/medication/') ||
    normalizedId.includes('/src/store/program/') ||
    normalizedId.includes('/src/store/workflow/')
  ) {
    return 'store-workflow';
  }

  if (normalizedId.includes('/src/store/')) {
    return 'store';
  }

  if (
    normalizedId.includes('/src/global/') ||
    normalizedId.includes('/src/config/') ||
    normalizedId.includes('/src/constants/')
  ) {
    return 'runtime';
  }

  return undefined;
};

export default defineConfig(({ mode }) => {
  // Dev-server-only: used solely to pick the local proxy target below, never shipped to
  // the browser bundle. The app itself reads REACT_APP_BASE_URL from
  // window.__APP_CONFIG__ at runtime (see src/config/env.ts) so the build stays
  // environment-agnostic.
  const localEnv = loadEnv(mode, process.cwd(), '');
  const host = process.env.HOST || '0.0.0.0';
  const port = Number(process.env.PORT || 3000);
  const buildPath = process.env.BUILD_PATH || 'build';
  const serviceProxy = buildServiceProxies(localEnv.REACT_APP_BASE_URL);

  return {
    plugins: [
      react(),
      svgr({
        exportType: 'named',
        namedExport: 'ReactComponent',
        svgo: false,
      }),
    ],
    css: {
      preprocessorOptions: {
        scss: {
          quietDeps: true,
        },
      },
    },
    resolve: {
      alias: [
        {
          find: /^lottie-web$/,
          replacement: 'lottie-web/build/player/esm/lottie_light.min.js',
        },
      ],
    },
    server: {
      host,
      port,
      https: getHttpsConfig(),
      proxy: serviceProxy,
    },
    preview: {
      host,
      port,
      https: getHttpsConfig(),
      proxy: serviceProxy,
    },
    build: {
      outDir: buildPath,
      sourcemap: false,
      chunkSizeWarningLimit: 900,
      rolldownOptions: {
        output: {
          manualChunks: getManualChunkName,
        },
      },
    },
  };
});
