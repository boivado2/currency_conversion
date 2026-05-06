require('./helpers/register-core-alias');
export {};
const test = require('node:test');
const assert = require('node:assert/strict');
const createConversionService = require('../services/conversions/create-conversion');

test('createConversion converts and stores a successful request', async () => {
  const createdAt = new Date('2026-05-04T10:30:00.000Z');
  const savedRecords: Record<string, unknown>[] = [];

  const createConversion = createConversionService.build({
    ratesProxy: async () => [
      {
        currency: 'NGN',
        buyValue: 1500,
      },
    ],
    repository: {
      async createConversion(data: Record<string, unknown>) {
        savedRecords.push(data);
        return {
          ...data,
          createdAt,
        };
      },
    },
  });

  const response = await createConversion({
    fromCurrency: 'USD',
    toCurrency: 'NGN',
    amount: 100,
  });

  assert.deepEqual(response, {
    fromCurrency: 'USD',
    toCurrency: 'NGN',
    amount: 100,
    exchangeRate: 1500,
    convertedAmount: 150000,
    createdAt,
  });

  assert.equal(savedRecords.length, 1);
  assert.equal(savedRecords[0].convertedAmount, 150000);
});

test('createConversion rejects invalid amount', async () => {
  const createConversion = createConversionService.build({
    ratesProxy: async () => [],
    repository: {
      async createConversion() {
        throw new Error('repository should not be called');
      },
    },
  });

  await assert.rejects(
    () => createConversion({ fromCurrency: 'USD', toCurrency: 'NGN', amount: -1 }),
    /amount must be a positive number/
  );
});
