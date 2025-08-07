import { useState, useEffect } from "react";

const LandDetailsOutput = ({ results }) => {
  const [savedResults, setSavedResults] = useState(null);

  useEffect(() => {
    const saved = localStorage.getItem("landDetailsResults");
    if (saved) {
      setSavedResults(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    if (results) {
      setSavedResults(results);
    }
  }, [results]);

  const formatNumber = (num) => {
    return new Intl.NumberFormat('en-IN').format(Math.round(num));
  };

  if (!savedResults) {
    return (
      <div className="card h-100">
        <div className="card-header">
          <h6 className="card-title text-primary mb-0">Land Details Results</h6>
        </div>
        <div className="card-body">
          <p className="text-muted text-center py-4">
            No land details data available
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="card h-100">
      <div className="card-header">
        <h6 className="card-title text-primary mb-0">Land Details Results</h6>
      </div>
      <div className="card-body">
        <div className="d-flex flex-column gap-2">
          <div className="d-flex justify-content-between align-items-center py-2 border-bottom">
            <span className="small fw-medium">Net Plot Area:</span>
            <span className="small">{formatNumber(savedResults.netPlotArea)} sq ft</span>
          </div>
          
          <div className="d-flex justify-content-between align-items-center py-2 border-bottom">
            <span className="small fw-medium">Basic FSI:</span>
            <span className="small">{formatNumber(savedResults.basicFSI)} sq ft</span>
          </div>
          
          <div className="d-flex justify-content-between align-items-center py-2 border-bottom">
            <span className="small fw-medium">Premium:</span>
            <span className="small">{formatNumber(savedResults.premium)} sq ft</span>
          </div>
          
          <div className="d-flex justify-content-between align-items-center py-2 border-bottom">
            <span className="small fw-medium">TDR:</span>
            <span className="small">{formatNumber(savedResults.tdr)} sq ft</span>
          </div>
          
          <div className="d-flex justify-content-between align-items-center py-2 border-bottom bg-light px-2 rounded">
            <span className="small fw-semibold">Max Building Potential:</span>
            <span className="small fw-semibold">{formatNumber(savedResults.maxBuildingPotential)} sq ft</span>
          </div>
          

         





          {savedResults.commercialMax && savedResults.residentialMax ? (
            <>
              {/* Calculate ancillary areas */}
              {(() => {
                const landFormData = JSON.parse(localStorage.getItem('landDetailsForm') || '{}');
                const commercialSplit = (parseFloat(landFormData.commercialSplit) || 0) / 100;
                const residentialSplit = (parseFloat(landFormData.residentialSplit) || 0) / 100;
                
                const ancillaryCommercial = (savedResults.maxBuildingPotential * commercialSplit) * 0.8;
                const ancillaryResidential = (savedResults.maxBuildingPotential * residentialSplit) * 0.6;
                
                return (
                  <>
              <div className="d-flex justify-content-between align-items-center py-2 border-bottom">
                      <span className="small fw-medium">Area of Commercial Ancillary:</span>
                      <span className="small">{formatNumber(ancillaryCommercial)} sq ft</span>
              </div>

              <div className="d-flex justify-content-between align-items-center py-2 border-bottom">
                <span className="small fw-medium">Area of Residential Ancillary:</span>
                      <span className="small">{formatNumber(ancillaryResidential)} sq ft</span>
              </div>
                  </>
                );
              })()}

              <div className="d-flex justify-content-between align-items-center py-2 border-bottom">
                <span className="small fw-medium">Commercial Max Area:</span>
                <span className="small">{formatNumber(savedResults.commercialMax)} sq ft</span>
              </div>
              
              <div className="d-flex justify-content-between align-items-center py-2 border-bottom">
                <span className="small fw-medium">Residential Max Area:</span>
                <span className="small">{formatNumber(savedResults.residentialMax)} sq ft</span>
              </div>
            </>
          ) : (
            <div className="d-flex justify-content-between align-items-center py-2 border-bottom">
              <span className="small fw-medium">Ancillary:</span>
              <span className="small">{formatNumber(savedResults.ancillary)} sq ft</span>
            </div>
          )}
          
          <div className="d-flex justify-content-between align-items-center py-3 bg-primary bg-opacity-10 px-2 rounded">
            <span className="small fw-bold text-white">Max Permissible Area:</span>
            <span className="small fw-bold text-white">{formatNumber(savedResults.maxPermissibleArea)} sq ft</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LandDetailsOutput; 