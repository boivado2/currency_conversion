const ConversionModel = require('../../models/conversion');
export {};

type CreateConversionData = {
  fromCurrency: string;
  toCurrency: string;
  amount: number;
  exchangeRate: number;
  convertedAmount: number;
  requestMeta: Record<string, unknown>;
};

type SavedConversion = CreateConversionData & {
  createdAt: Date;
  updatedAt?: Date;
};

async function createConversion(data: CreateConversionData): Promise<SavedConversion> {
  const conversion = await ConversionModel.create(data);
  return conversion.toObject();
}

module.exports = {
  createConversion,
};
