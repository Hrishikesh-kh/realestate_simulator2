# IRR Calculator Backend

A FastAPI backend service for calculating Internal Rate of Return (IRR) using numpy-financial library.

## Setup

1. Install dependencies:
```bash
pip install -r requirements.txt
```

2. Run the server:
```bash
python main.py
```

Or using uvicorn directly:
```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

## API Endpoints

### Health Check
- **GET** `/health`
- Returns API status

### Calculate IRR
- **POST** `/calculate-irr`
- Request body:
```json
{
  "cash_flows": [1000, -500, 300, 400, 200],
  "project_duration": 4
}
```
- Response:
```json
{
  "irr_percentage": 12.34,
  "irr_decimal": 0.1234,
  "success": true,
  "message": "IRR calculated successfully: 12.34%"
}
```

## API Documentation

Once the server is running, visit:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc 