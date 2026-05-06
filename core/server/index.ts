const fs = require('fs');
const path = require('path');
const express = require('express');
const { appLogger } = require('@app-core/logger');
const { ERROR_CODE } = require('@app-core/errors');
import type { Express, NextFunction, Request, Response } from 'express';

type HttpMethod = 'get' | 'post' | 'put' | 'patch' | 'delete';

type RequestProperties = {
  request_id?: string | string[];
  ip_address?: string;
  user_agent?: string;
};

type RequestContext = {
  body: Record<string, unknown>;
  headers: Request['headers'];
  params: Request['params'];
  query: Request['query'];
  properties: RequestProperties;
};

type HandlerHelpers = {
  http_statuses: typeof http_statuses;
};

type HandlerResult = {
  status?: number;
  data: unknown;
};

type ControllerConfig = {
  path: string;
  method: HttpMethod;
  handler: (rc: RequestContext, helpers: HandlerHelpers) => Promise<HandlerResult>;
};

type ControllerFolderConfig = {
  path: string;
};

const http_statuses = {
  HTTP_200_OK: 200,
  HTTP_201_CREATED: 201,
  HTTP_400_BAD_REQUEST: 400,
  HTTP_401_UNAUTHORIZED: 401,
  HTTP_404_NOT_FOUND: 404,
  HTTP_422_UNPROCESSABLE_ENTITY: 422,
  HTTP_500_INTERNAL_SERVER_ERROR: 500,
};

function createHandler(config: ControllerConfig): ControllerConfig {
  return config;
}

function createServer(): Express {
  const app = express();
  app.use(express.json());
  app.get('/health', (req: Request, res: Response) =>
    res.status(http_statuses.HTTP_200_OK).json({ data: { status: 'ok' } })
  );
  return app;
}

function createRequestContext(req: Request): RequestContext {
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

function registerController(app: Express, controller: ControllerConfig): void {
  const method = controller.method.toLowerCase() as HttpMethod;

  app[method](controller.path, async (req: Request, res: Response, next: NextFunction) => {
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

function registerControllers(app: Express, controllerConfigs: ControllerFolderConfig[]): void {
  controllerConfigs.forEach((config) => {
    const absolutePath = path.resolve(config.path);
    const files = fs.readdirSync(absolutePath).filter((file: string) => file.endsWith('.js'));

    files.forEach((file: string) => {
      const controller = require(path.join(absolutePath, file));
      registerController(app, controller);
      appLogger.info(`Registered ${controller.method.toUpperCase()} ${controller.path}`);
    });
  });

  app.use((req: Request, res: Response) => {
    res.status(http_statuses.HTTP_404_NOT_FOUND).json({
      error: {
        message: 'Route not found',
        code: ERROR_CODE.NOTFOUNDERR,
      },
    });
  });

  app.use((error: Error & { statusCode?: number; code?: string }, req: Request, res: Response, next: NextFunction) => {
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

export {};
