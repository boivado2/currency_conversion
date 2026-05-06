import { ERROR_CODE, throwAppError } from '@app-core/errors';
import httpRequest from '@app-core/http-request';
import ConversionMessages from '@app-core/messages/conversions';

type CurrencyRate = {
  type?: string;
  clientId?: string;
  currency: string;
  buyValue: number;
  sellValue?: number;
  createdAt?: string;
  updatedAt?: string;
  id?: string;
};

const MOCK_RATES: CurrencyRate[] = [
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

export default async function getCurrencyRates(): Promise<CurrencyRate[]> {
  if (process.env.EXCHANGE_RATE_MODE === 'mock') {
    return MOCK_RATES;
  }

  try {
    const url = process.env.EXCHANGE_RATE_API_URL;
    if (!url) {
      throwAppError(ConversionMessages.RATE_API_FAILURE, ERROR_CODE.DEPENDENCYERR);
    }

    const response = await httpRequest.get(url);
    return response.data.data || [];
  } catch (error: unknown) {
    throwAppError(ConversionMessages.RATE_API_FAILURE, ERROR_CODE.DEPENDENCYERR);
    throw error;
  }
}
