const ERROR_CODE = {
  VALIDATIONERR: 'VALIDATIONERR',
  NOAUTHERR: 'NOAUTHERR',
  NOTFOUNDERR: 'NOTFOUNDERR',
  DEPENDENCYERR: 'DEPENDENCYERR',
  SERVERERR: 'SERVERERR',
};

const STATUS_BY_ERROR_CODE = {
  [ERROR_CODE.VALIDATIONERR]: 422,
  [ERROR_CODE.NOAUTHERR]: 401,
  [ERROR_CODE.NOTFOUNDERR]: 404,
  [ERROR_CODE.DEPENDENCYERR]: 502,
  [ERROR_CODE.SERVERERR]: 500,
};

function throwAppError(message, code = ERROR_CODE.SERVERERR) {
  const error = new Error(message);
  error.code = code;
  error.statusCode = STATUS_BY_ERROR_CODE[code] || 500;
  throw error;
}

module.exports = {
  ERROR_CODE,
  throwAppError,
};
