const { createHandler } = require('@app-core/server');
export {};
const createConversionService = require('../../services/conversions/create-conversion');

module.exports = createHandler({
  path: '/conversions',
  method: 'post',
  async handler(rc: { body: Record<string, unknown>; properties: Record<string, unknown> }, helpers: { http_statuses: Record<string, number> }) {
    const payload = {
      ...rc.body,
      requestMeta: rc.properties,
    };

    const response = await createConversionService(payload);
    return {
      status: helpers.http_statuses.HTTP_201_CREATED as number,
      data: response,
    };
  },
});
