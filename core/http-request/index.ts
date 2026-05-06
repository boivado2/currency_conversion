const axios = require('axios');
export {};

module.exports = axios.create({
  timeout: 10000,
});
