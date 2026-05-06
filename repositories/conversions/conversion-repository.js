const ConversionModel = require('../../models/conversion');

async function createConversion(data) {
  const conversion = await ConversionModel.create(data);
  return conversion.toObject();
}

module.exports = {
  createConversion,
};
