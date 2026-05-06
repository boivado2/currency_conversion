const ConversionMessages = {
  SAME_CURRENCY: 'fromCurrency and toCurrency must be different',
  RATE_NOT_FOUND: 'Exchange rate for target currency was not found',
  RATE_API_FAILURE: 'Unable to fetch exchange rates',
} as const;

module.exports = ConversionMessages;

export {};
