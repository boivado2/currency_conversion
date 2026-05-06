const { createHandler } = require('@app-core/server');
const createConversionService = require('../../services/conversions/create-conversion');

module.exports = createHandler({
  path: '/conversions',
  method: 'post',
  async handler(rc, helpers) {
    const payload = {
      ...rc.body,
      requestMeta: rc.properties,
    };

    const response = await createConversionService(payload);
    return {
      status: helpers.http_statuses.HTTP_201_CREATED,
      data: response,
    };
  },
});
