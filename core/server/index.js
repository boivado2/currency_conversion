const fs = require('fs');
const path = require('path');
const express = require('express');
const { appLogger } = require('@app-core/logger');
const { ERROR_CODE } = require('@app-core/errors');

const http_statuses = {
  HTTP_200_OK: 200,
  HTTP_201_CREATED: 201,
  HTTP_400_BAD_REQUEST: 400,
  HTTP_401_UNAUTHORIZED: 401,
  HTTP_404_NOT_FOUND: 404,
  HTTP_422_UNPROCESSABLE_ENTITY: 422,
  HTTP_500_INTERNAL_SERVER_ERROR: 500,
};

function createHandler(config) {
  return config;
}

function createServer() {
  const app = express();
  app.use(express.json());
  app.get('/health', (req, res) => res.status(http_statuses.HTTP_200_OK).json({ data: { status: 'ok' } }));
  return app;
}

function createRequestContext(req) {
  return {
    body: req.body || {},
    headers: req.headers || {},
    params: req.params || {},
    query: req.query || {},
    properties: {
      request_id: req.headers['x-request-id'],
      ip_address: req.ip,
      user_agent: req.headers['user-agent'],
    },
  };
}

function registerController(app, controller) {
  const method = controller.method.toLowerCase();

  app[method](controller.path, async (req, res, next) => {
    try {
      const rc = createRequestContext(req);
      const result = await controller.handler(rc, { http_statuses });
      const status = result.status || http_statuses.HTTP_200_OK;
      res.status(status).json({ data: result.data });
    } catch (error) {
      next(error);
    }
  });
}

function registerControllers(app, controllerConfigs) {
  controllerConfigs.forEach((config) => {
    const absolutePath = path.resolve(process.cwd(), config.path);
    const files = fs.readdirSync(absolutePath).filter((file) => file.endsWith('.js'));

    files.forEach((file) => {
      const controller = require(path.join(absolutePath, file));
      registerController(app, controller);
      appLogger.info(`Registered ${controller.method.toUpperCase()} ${controller.path}`);
    });
  });

  app.use((req, res) => {
    res.status(http_statuses.HTTP_404_NOT_FOUND).json({
      error: {
        message: 'Route not found',
        code: ERROR_CODE.NOTFOUNDERR,
      },
    });
  });

  app.use((error, req, res, next) => {
    const status = error.statusCode || http_statuses.HTTP_500_INTERNAL_SERVER_ERROR;
    appLogger.error(error.message, error);
    res.status(status).json({
      error: {
        message: error.message || 'Unexpected server error',
        code: error.code || ERROR_CODE.SERVERERR,
      },
    });
  });
}

module.exports = {
  createHandler,
  createServer,
  registerControllers,
  http_statuses,
};
