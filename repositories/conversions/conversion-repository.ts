import ConversionModel from '../../models/conversion';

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

export async function createConversion(data: CreateConversionData): Promise<SavedConversion> {
  const conversion = await ConversionModel.create(data);
  return conversion.toObject();
}

export default {
  createConversion,
};
