# Real Estate IRR Calculator

A comprehensive real estate investment analysis tool with IRR (Internal Rate of Return) calculation capabilities.

## Features

- **Land Details Analysis**: Calculate permissible and proposed FSI, carpet area, and saleable area
- **Revenue Projections**: Residential and commercial rate calculations
- **Cost Breakdown**: Detailed cost analysis including land, construction, administrative costs
- **IRR Calculation**: Real-time IRR calculation using numpy-financial library
- **Dynamic Forms**: Interactive forms with real-time validation
- **Data Persistence**: All data saved to localStorage
- **Responsive Design**: Bootstrap-based responsive UI

## Project Structure

```
Real-estate-simulator/
├── src/                    # Frontend React application
│   ├── components/         # React components
│   ├── pages/             # Page components
│   └── ...
├── backend/               # Python FastAPI backend
│   ├── main.py           # FastAPI application
│   ├── requirements.txt   # Python dependencies
│   └── ...
└── README.md             # This file
```

## Setup Instructions

### Frontend Setup

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

The frontend will be available at `http://localhost:5173`

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install Python dependencies:
```bash
pip install -r requirements.txt
```

3. Start the backend server:
```bash
python main.py
```

Or use the provided scripts:
- Windows: `start_backend.bat`
- Unix/Mac: `./start_backend.sh`

The backend will be available at `http://localhost:8000`

## API Documentation

Once the backend is running, visit:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

### IRR Calculation API

**Endpoint**: `POST /calculate-irr`

**Request Body**:
```json
{
  "cash_flows": [1000, -500, 300, 400, 200],
  "project_duration": 4
}
```

**Response**:
```json
{
  "irr_percentage": 12.34,
  "irr_decimal": 0.1234,
  "success": true,
  "message": "IRR calculated successfully: 12.34%"
}
```

## Usage

1. **Complete Page 1 Forms**:
   - Land Details
   - Revenue Details
   - Cost Details
   - FSI Proposal

2. **Navigate to IRR Calculator**:
   - Click "Calculate IRR" from the Dashboard

3. **Configure IRR Parameters**:
   - Set Project Duration (1-15 years)
   - Enter percentage distributions for each cost type
   - Ensure total percentages equal 100% for each category

4. **View Results**:
   - Revenue breakdown (Cashflow and Total sales in flow)
   - Cost breakdown (Land Cost to Miscellaneous Cost)
   - Net Cash Generation calculations
   - Real-time IRR calculations for both Permissible and Proposed scenarios

## Technical Details

### Frontend Technologies
- React 18
- React Router
- Bootstrap 5
- Local Storage API

### Backend Technologies
- FastAPI
- numpy-financial
- CORS middleware

### IRR Calculation
- Uses numpy-financial library for accurate IRR calculation
- Handles edge cases and validation
- Real-time calculation triggered by form changes

## Data Flow

1. **Form Inputs** → localStorage
2. **Base Calculations** → CostOutput component
3. **IRR Form Data** → IRR Calculation components
4. **Net Cash Generation** → Backend API
5. **IRR Results** → Display in UI

## Troubleshooting

### Backend Issues
- Ensure Python 3.7+ is installed
- Check that all dependencies are installed: `pip install -r requirements.txt`
- Verify the server is running on port 8000

### Frontend Issues
- Check that the backend is running and accessible
- Verify CORS settings if making cross-origin requests
- Check browser console for API errors

### IRR Calculation Issues
- Ensure cash flows are valid (at least one positive and one negative)
- Check that project duration matches the number of cash flows
- Verify all percentage inputs sum to 100% for each category
