# Currency Conversion API

Small TypeScript/Node.js backend for the Payfonte assessment. It accepts a conversion request, fetches the target currency exchange rate, calculates the converted amount, saves the transaction, and returns a structured response.

## Project Shape

```text
app.ts
core/
  database/
  errors/
  http-request/
  logger/
  messages/
  server/
  validator/
controllers/
  conversions/
middlewares/
models/
proxies/
repositories/
services/
tests/
```

The project follows the requested MVC-style flow:

```text
Client Request -> Server Function -> Middleware -> Controller Handler -> Service -> Proxy/Repository -> Third Party API/Database
```

## Setup

```powershell
npm install
Copy-Item .env.example .env
npm start
```

The server runs on `http://localhost:8811` by default.

`npm start` compiles the TypeScript source into `dist/` before running the compiled app.

## Environment

| Name | Default | Description |
| --- | --- | --- |
| `PORT` | `8811` | HTTP server port |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/conversion_api` | MongoDB connection string |
| `EXCHANGE_RATE_API_URL` | Provided staging URL | External exchange-rate endpoint |
| `EXCHANGE_RATE_MODE` | `live` | Use `mock` to avoid calling the external API locally |

## API Route

### `POST /conversions`

Request:

```json
{
  "fromCurrency": "USD",
  "toCurrency": "NGN",
  "amount": 100
}
```

Response:

```json
{
  "data": {
    "fromCurrency": "USD",
    "toCurrency": "NGN",
    "amount": 100,
    "exchangeRate": 1373,
    "convertedAmount": 137300,
    "createdAt": "2026-05-04T10:30:00.000Z"
  }
}
```

The service accepts both camelCase and snake_case request keys, but returns the camelCase shape used in the assessment prompt.

## Testing

```bash
npm test
```

The included test compiles the TypeScript project and then tests the conversion service with mocked exchange-rate and repository dependencies.
