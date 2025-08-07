from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List
import numpy_financial as npf
import numpy as np

app = FastAPI(title="IRR Calculator API", version="1.0.0")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:5174", "http://127.0.0.1:5174", "http://localhost:5175", "http://127.0.0.1:5175","http://172.16.36.43:5175","http://192.168.1.67:5175"],  # React dev server
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
    allow_origin_regex=None,
    expose_headers=["*"],
    max_age=86400,
)

class IRRRequest(BaseModel):
    cash_flows: List[float]
    project_duration: int

class IRRResponse(BaseModel):
    irr_percentage: float
    irr_decimal: float
    success: bool
    message: str

@app.get("/")
async def root():
    return {"message": "IRR Calculator API is running"}

@app.options("/calculate-irr")
async def options_calculate_irr():
    return {"message": "OK"}

@app.post("/calculate-irr", response_model=IRRResponse)
async def calculate_irr(request: IRRRequest):
    try:
        print(f"Received request: {request}")
        # Validate input
        if len(request.cash_flows) != request.project_duration + 1:
            print(f"Expected {request.project_duration + 1} cash flows for {request.project_duration} years (including year 0)")
            raise HTTPException(
                status_code=400, 
                detail=f"Expected {request.project_duration + 1} cash flows for {request.project_duration} years (including year 0)"
            )
        
        if not request.cash_flows:
            print("Cash flows cannot be empty")
            raise HTTPException(status_code=400, detail="Cash flows cannot be empty")
        
        # Convert to numpy array
        cash_flows = np.array(request.cash_flows)
        
        # Calculate IRR using numpy_financial
        try:
            irr_decimal = npf.irr(cash_flows)
            
            # Check for NaN or None values
            if irr_decimal is None or np.isnan(irr_decimal) or np.isinf(irr_decimal):
                return IRRResponse(
                    irr_percentage=0.0,
                    irr_decimal=0.0,
                    success=False,
                    message="IRR could not be calculated. Please check the input cash flows."
                )
            
            # Convert to percentage
            irr_percentage = irr_decimal * 100
            
            # Check if the result is valid
            if np.isnan(irr_percentage) or np.isinf(irr_percentage):
                return IRRResponse(
                    irr_percentage=0.0,
                    irr_decimal=0.0,
                    success=False,
                    message="IRR calculation resulted in an invalid value. Please check the input cash flows."
                )
                
        except Exception as calc_error:
            return IRRResponse(
                irr_percentage=0.0,
                irr_decimal=0.0,
                success=False,
                message=f"Error calculating IRR: {str(calc_error)}"
            )
        
        return IRRResponse(
            irr_percentage=irr_percentage,
            irr_decimal=irr_decimal,
            success=True,
            message=f"IRR calculated successfully: {irr_percentage:.2f}%"
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error calculating IRR: {str(e)}")

@app.get("/health")
async def health_check():
    return {"status": "healthy", "message": "IRR Calculator API is operational"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000) 