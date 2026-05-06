const path = require('node:path');
export {};
const Module = require('node:module');

const projectRoot = path.resolve(__dirname, '../..');
const originalResolveFilename = Module._resolveFilename;

Module._resolveFilename = function resolveAppCoreAlias(
  request: string,
  parent: unknown,
  isMain: boolean,
  options: unknown
) {
  if (request.startsWith('@app-core/')) {
    const corePath = path.join(projectRoot, 'core', request.replace('@app-core/', ''));
    return originalResolveFilename.call(this, corePath, parent, isMain, options);
  }

  return originalResolveFilename.call(this, request, parent, isMain, options);
};
