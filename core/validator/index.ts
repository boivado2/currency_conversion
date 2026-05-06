const { throwAppError, ERROR_CODE } = require('@app-core/errors');

type ConversionPayload = {
  fromCurrency?: unknown;
  from_currency?: unknown;
  toCurrency?: unknown;
  to_currency?: unknown;
  amount?: unknown;
};

type ValidatedConversionPayload = {
  fromCurrency: string;
  toCurrency: string;
  amount: number;
};

function parse(spec: string): string {
  return spec;
}

function validateCurrencyCode(value: unknown, fieldName: string): string {
  if (typeof value !== 'string' || !/^[A-Za-z]{3}$/.test(value)) {
    throwAppError(`${fieldName} must be a valid 3-letter currency code`, ERROR_CODE.VALIDATIONERR);
  }

  return String(value).toUpperCase();
}

function validateAmount(value: unknown): number {
  const amount = Number(value);

  if (!Number.isFinite(amount) || amount <= 0) {
    throwAppError('amount must be a positive number', ERROR_CODE.VALIDATIONERR);
  }

  return amount;
}

function validateConversionPayload(payload: ConversionPayload): ValidatedConversionPayload {
  const fromCurrency = payload.fromCurrency || payload.from_currency;
  const toCurrency = payload.toCurrency || payload.to_currency;

  return {
    fromCurrency: validateCurrencyCode(fromCurrency, 'fromCurrency'),
    toCurrency: validateCurrencyCode(toCurrency, 'toCurrency'),
    amount: validateAmount(payload.amount),
  };
}

function validate(payload: ConversionPayload, spec: string): ValidatedConversionPayload | ConversionPayload {
  if (spec === 'conversion-payload') {
    return validateConversionPayload(payload);
  }

  return payload;
}

module.exports = {
  parse,
  validate,
};

export {};
