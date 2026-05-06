import { createHandler, type HandlerHelpers, type RequestContext } from '@app-core/server';
import createConversionService from '../../services/conversions/create-conversion';

export default createHandler({
  path: '/conversions',
  method: 'post',
  async handler(rc: RequestContext, helpers: HandlerHelpers) {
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
