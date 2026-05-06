import fs from 'node:fs';
import path from 'node:path';
import express, { type Express, type NextFunction, type Request, type Response } from 'express';

import { ERROR_CODE } from '@app-core/errors';
import { appLogger } from '@app-core/logger';

type HttpMethod = 'get' | 'post' | 'put' | 'patch' | 'delete';

export type RequestProperties = {
  request_id?: string | string[];
  ip_address?: string;
  user_agent?: string;
};

export type RequestContext = {
  body: Record<string, unknown>;
  headers: Request['headers'];
  params: Request['params'];
  query: Request['query'];
  properties: RequestProperties;
};

export type HandlerHelpers = {
  http_statuses: typeof http_statuses;
};

export type HandlerResult = {
  status?: number;
  data: unknown;
};

export type ControllerConfig = {
  path: string;
  method: HttpMethod;
  handler: (rc: RequestContext, helpers: HandlerHelpers) => Promise<HandlerResult>;
};

export type ControllerFolderConfig = {
  path: string;
};

export const http_statuses = {
  HTTP_200_OK: 200,
  HTTP_201_CREATED: 201,
  HTTP_400_BAD_REQUEST: 400,
  HTTP_401_UNAUTHORIZED: 401,
  HTTP_404_NOT_FOUND: 404,
  HTTP_422_UNPROCESSABLE_ENTITY: 422,
  HTTP_500_INTERNAL_SERVER_ERROR: 500,
};

export function createHandler(config: ControllerConfig): ControllerConfig {
  return config;
}

export function createServer(): Express {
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

export async function registerControllers(app: Express, controllerConfigs: ControllerFolderConfig[]): Promise<void> {
  for (const config of controllerConfigs) {
    const absolutePath = path.resolve(config.path);
    const files = fs.readdirSync(absolutePath).filter((file: string) => file.endsWith('.js'));

    for (const file of files) {
      const controllerModule = await import(path.join(absolutePath, file));
      const controller = controllerModule.default || controllerModule;
      registerController(app, controller);
      appLogger.info(`Registered ${controller.method.toUpperCase()} ${controller.path}`);
    }
  }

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
