const httpRequest = require('@app-core/http-request');
const { throwAppError, ERROR_CODE } = require('@app-core/errors');
const ConversionMessages = require('@app-core/messages/conversions');

const MOCK_RATES = [
  {
    type: 'fiat',
    clientId: 'payfusion',
    currency: 'NGN',
    buyValue: 1373,
    sellValue: 1380,
  },
  {
    type: 'fiat',
    clientId: 'payfusion',
    currency: 'GHS',
    buyValue: 12.8,
    sellValue: 13.2,
  },
];

async function getCurrencyRates() {
  if (process.env.EXCHANGE_RATE_MODE === 'mock') {
    return MOCK_RATES;
  }

  try {
    const url = process.env.EXCHANGE_RATE_API_URL;
    const response = await httpRequest.get(url);
    return response.data.data || [];
  } catch (error) {
    throwAppError(ConversionMessages.RATE_API_FAILURE, ERROR_CODE.DEPENDENCYERR);
  }
}

module.exports = getCurrencyRates;
