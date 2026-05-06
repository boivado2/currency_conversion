const validator = require('@app-core/validator');
export {};
const { throwAppError, ERROR_CODE } = require('@app-core/errors');
const ConversionMessages = require('@app-core/messages/conversions');

const parsedSpec = validator.parse('conversion-payload');

type ConversionServiceData = {
  fromCurrency?: unknown;
  from_currency?: unknown;
  toCurrency?: unknown;
  to_currency?: unknown;
  amount?: unknown;
  requestMeta?: Record<string, unknown>;
};

type ValidatedConversionData = {
  fromCurrency: string;
  toCurrency: string;
  amount: number;
};

type CurrencyRate = {
  currency?: string;
  buyValue?: number | string;
};

type SavedConversion = {
  fromCurrency: string;
  toCurrency: string;
  amount: number;
  exchangeRate: number;
  convertedAmount: number;
  createdAt: Date;
};

type ConversionRepository = {
  createConversion(data: {
    fromCurrency: string;
    toCurrency: string;
    amount: number;
    exchangeRate: number;
    convertedAmount: number;
    requestMeta: Record<string, unknown>;
  }): Promise<SavedConversion>;
};

type CreateConversionDependencies = {
  repository?: ConversionRepository;
  ratesProxy?: () => Promise<CurrencyRate[]>;
};

type ConversionResponse = {
  fromCurrency: string;
  toCurrency: string;
  amount: number;
  exchangeRate: number;
  convertedAmount: number;
  createdAt: Date;
};

function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function findTargetRate(rates: CurrencyRate[], targetCurrency: string): CurrencyRate | undefined {
  return rates.find((rate) => rate.currency && rate.currency.toUpperCase() === targetCurrency);
}

function buildCreateConversionService(dependencies: CreateConversionDependencies = {}) {
  const repository = dependencies.repository || require('../../repositories/conversions/conversion-repository');
  const ratesProxy = dependencies.ratesProxy || require('../../proxies/exchange-rates/get-currency-rates');

  return async function createConversion(serviceData: ConversionServiceData): Promise<ConversionResponse> {
    const data = validator.validate(serviceData, parsedSpec) as ValidatedConversionData;

    if (data.fromCurrency === data.toCurrency) {
      throwAppError(ConversionMessages.SAME_CURRENCY, ERROR_CODE.VALIDATIONERR);
    }

    const rates = await ratesProxy();
    const rate = findTargetRate(rates, data.toCurrency);

    if (!rate) {
      throwAppError(ConversionMessages.RATE_NOT_FOUND, ERROR_CODE.NOTFOUNDERR);
    }

    const exchangeRate = Number(rate!.buyValue);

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

async function createConversion(serviceData: ConversionServiceData): Promise<ConversionResponse> {
  return buildCreateConversionService()(serviceData);
}

createConversion.build = buildCreateConversionService;

module.exports = createConversion;
