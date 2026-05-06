const { throwAppError, ERROR_CODE } = require('@app-core/errors');

function parse(spec) {
  return spec;
}

function validateCurrencyCode(value, fieldName) {
  if (typeof value !== 'string' || !/^[A-Za-z]{3}$/.test(value)) {
    throwAppError(`${fieldName} must be a valid 3-letter currency code`, ERROR_CODE.VALIDATIONERR);
  }

  return value.toUpperCase();
}

function validateAmount(value) {
  const amount = Number(value);

  if (!Number.isFinite(amount) || amount <= 0) {
    throwAppError('amount must be a positive number', ERROR_CODE.VALIDATIONERR);
  }

  return amount;
}

function validateConversionPayload(payload) {
  const fromCurrency = payload.fromCurrency || payload.from_currency;
  const toCurrency = payload.toCurrency || payload.to_currency;

  return {
    fromCurrency: validateCurrencyCode(fromCurrency, 'fromCurrency'),
    toCurrency: validateCurrencyCode(toCurrency, 'toCurrency'),
    amount: validateAmount(payload.amount),
  };
}

function validate(payload, spec) {
  if (spec === 'conversion-payload') {
    return validateConversionPayload(payload);
  }

  return payload;
}

module.exports = {
  parse,
  validate,
};
