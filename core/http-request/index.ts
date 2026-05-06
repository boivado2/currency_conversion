import axios from 'axios';

const httpRequest = axios.create({
  timeout: 10000,
});

export default httpRequest;
