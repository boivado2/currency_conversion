const validator = require('@app-core/validator');
const { throwAppError, ERROR_CODE } = require('@app-core/errors');
const ConversionMessages = require('@app-core/messages/conversions');

const parsedSpec = validator.parse('conversion-payload');

function roundCurrency(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function findTargetRate(rates, targetCurrency) {
  return rates.find((rate) => rate.currency && rate.currency.toUpperCase() === targetCurrency);
}

function buildCreateConversionService(dependencies = {}) {
  const repository = dependencies.repository || require('../../repositories/conversions/conversion-repository');
  const ratesProxy = dependencies.ratesProxy || require('../../proxies/exchange-rates/get-currency-rates');

  return async function createConversion(serviceData) {
    const data = validator.validate(serviceData, parsedSpec);

    if (data.fromCurrency === data.toCurrency) {
      throwAppError(ConversionMessages.SAME_CURRENCY, ERROR_CODE.VALIDATIONERR);
    }

    const rates = await ratesProxy();
    const rate = findTargetRate(rates, data.toCurrency);

    if (!rate) {
      throwAppError(ConversionMessages.RATE_NOT_FOUND, ERROR_CODE.NOTFOUNDERR);
    }

    const exchangeRate = Number(rate.buyValue);

    if (!Number.isFinite(exchangeRate) || exchangeRate <= 0) {
      throwAppError(ConversionMessages.RATE_NOT_FOUND, ERROR_CODE.NOTFOUNDERR);
    }

    const convertedAmount = roundCurrency(data.amount * exchangeRate);
    const savedConversion = await repository.createConversion({
      fromCurrency: data.fromCurrency,
      toCurrency: data.toCurrency,
      amount: data.amount,
      exchangeRate,
      convertedAmount,
      requestMeta: serviceData.requestMeta || {},
    });

    return {
      fromCurrency: savedConversion.fromCurrency,
      toCurrency: savedConversion.toCurrency,
      amount: savedConversion.amount,
      exchangeRate: savedConversion.exchangeRate,
      convertedAmount: savedConversion.convertedAmount,
      createdAt: savedConversion.createdAt,
    };
  };
}

async function createConversion(serviceData) {
  return buildCreateConversionService()(serviceData);
}

createConversion.build = buildCreateConversionService;

module.exports = createConversion;
