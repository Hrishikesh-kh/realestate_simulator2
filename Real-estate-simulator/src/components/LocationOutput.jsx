import { useState, useEffect } from "react";

const RevenueOutput = ({ data }) => {
  const [savedData, setSavedData] = useState(null);
  const [zoningType, setZoningType] = useState("");
  const [landResults, setLandResults] = useState(null);
  const [fsiProposalData, setFsiProposalData] = useState(null);
  const [landFormData, setLandFormData] = useState(null);

  useEffect(() => {
    const saved = localStorage.getItem("revenueForm");
    if (saved) {
      setSavedData(JSON.parse(saved));
    }
    
    const savedZoningType = localStorage.getItem("zoningType");
    if (savedZoningType) {
      setZoningType(savedZoningType.toLowerCase());
    }

    const savedLandResults = localStorage.getItem("landDetailsResults");
    if (savedLandResults) {
      setLandResults(JSON.parse(savedLandResults));
    }

    const savedFsiProposal = localStorage.getItem("fsiProposalData");
    if (savedFsiProposal) {
      setFsiProposalData(JSON.parse(savedFsiProposal));
    }

    const savedLandForm = localStorage.getItem("landDetailsForm");
    if (savedLandForm) {
      setLandFormData(JSON.parse(savedLandForm));
    }
  }, []);

  useEffect(() => {
    if (data) {
      setSavedData(data);
    }
  }, [data]);

  // Listen for zoning type changes
  useEffect(() => {
    const handleZoningChange = () => {
      const savedZoningType = localStorage.getItem("zoningType");
      if (savedZoningType) {
        setZoningType(savedZoningType.toLowerCase());
      }
      
      // Also refresh land results data when land details are updated
      const savedLandResults = localStorage.getItem("landDetailsResults");
      if (savedLandResults) {
        setLandResults(JSON.parse(savedLandResults));
      }
      
      // Also refresh land form data for mixed zoning calculations
      const savedLandForm = localStorage.getItem("landDetailsForm");
      if (savedLandForm) {
        setLandFormData(JSON.parse(savedLandForm));
      }
    };

    const handleFsiProposalUpdate = () => {
      const savedFsiProposal = localStorage.getItem("fsiProposalData");
      if (savedFsiProposal) {
        setFsiProposalData(JSON.parse(savedFsiProposal));
      }
    };

    const handleRevenueUpdate = () => {
      const savedRevenue = localStorage.getItem("revenueForm");
      if (savedRevenue) {
        setSavedData(JSON.parse(savedRevenue));
      }
    };

    window.addEventListener('landDetailsUpdated', handleZoningChange);
    window.addEventListener('fsiProposalUpdated', handleFsiProposalUpdate);
    window.addEventListener('revenueFormUpdated', handleRevenueUpdate);
    
    return () => {
      window.removeEventListener('landDetailsUpdated', handleZoningChange);
      window.removeEventListener('fsiProposalUpdated', handleFsiProposalUpdate);
      window.removeEventListener('revenueFormUpdated', handleRevenueUpdate);
    };
  }, []);

  const formatNumber = (num) => {
    return new Intl.NumberFormat('en-IN').format(Math.round(num));
  };

  const formatRevenue = (num) => {
    // For revenue calculations, we want to be more precise and avoid rounding errors
    return new Intl.NumberFormat('en-IN').format(Math.round(num));
  };

  const calculateProposedMaxPermissibleArea = () => {
    if (!fsiProposalData) return 0;
    const proposedMaxBuilding = parseFloat(fsiProposalData.Proposed_Max_Building_Potential) || 0;
    
    return proposedMaxBuilding + 
      (zoningType === 'commercial' && fsiProposalData.Proposed_Commercial_Ancillary_Area_Constant ? 
        proposedMaxBuilding * parseFloat(fsiProposalData.Proposed_Commercial_Ancillary_Area_Constant) : 0) +
      (zoningType === 'residential' && fsiProposalData.Proposed_Residential_Ancillary_Area_Constant ? 
        proposedMaxBuilding * parseFloat(fsiProposalData.Proposed_Residential_Ancillary_Area_Constant) : 0) +
      (zoningType === 'mixed' ? 
        ((proposedMaxBuilding * 
         ((parseFloat(landFormData?.commercialSplit) || 0) / 100)) * 
         (parseFloat(fsiProposalData.Proposed_Commercial_Ancillary_Area_Constant) || 0)) +
        ((proposedMaxBuilding * 
         ((parseFloat(landFormData?.residentialSplit) || 0) / 100)) * 
         (parseFloat(fsiProposalData.Proposed_Residential_Ancillary_Area_Constant) || 0)) : 0);
  };

  const getCommercialMaxAreaPermissible = () => {
    if (zoningType === 'mixed' && landResults && landFormData) {
      // For mixed zoning, calculate Commercial Max Area from Land Details Results
      const maxBuildingPotential = parseFloat(landResults.maxBuildingPotential) || 0;
      const commercialSplit = (parseFloat(landFormData.commercialSplit) || 0) / 100;
      const ancillaryCommercial = (maxBuildingPotential * commercialSplit) * 0.8;
      return ancillaryCommercial + (maxBuildingPotential * commercialSplit);
    }
    return parseFloat(landResults?.commercialMax) || 0;
  };

  const getCommercialMaxAreaProposed = () => {
    if (!fsiProposalData || !landFormData) return 0;
    const proposedMaxBuilding = parseFloat(fsiProposalData.Proposed_Max_Building_Potential) || 0;
    const commercialSplit = (parseFloat(landFormData.commercialSplit) || 0) / 100;
    const ancillaryConstant = parseFloat(fsiProposalData.Proposed_Commercial_Ancillary_Area_Constant) || 0;
    
    return (proposedMaxBuilding * commercialSplit) + 
           (proposedMaxBuilding * commercialSplit * ancillaryConstant);
  };

  const getResidentialMaxAreaPermissible = () => {
    if (zoningType === 'mixed' && landResults && landFormData) {
      // For mixed zoning, calculate Residential Max Area from Land Details Results
      const maxBuildingPotential = parseFloat(landResults.maxBuildingPotential) || 0;
      const residentialSplit = (parseFloat(landFormData.residentialSplit) || 0) / 100;
      const ancillaryResidential = (maxBuildingPotential * residentialSplit) * 0.6;
      return ancillaryResidential + (maxBuildingPotential * residentialSplit);
    }
    return parseFloat(landResults?.residentialMax) || 0;
  };

  const getResidentialMaxAreaProposed = () => {
    if (!fsiProposalData || !landFormData) return 0;
    const proposedMaxBuilding = parseFloat(fsiProposalData.Proposed_Max_Building_Potential) || 0;
    const residentialSplit = (parseFloat(landFormData.residentialSplit) || 0) / 100;
    const ancillaryConstant = parseFloat(fsiProposalData.Proposed_Residential_Ancillary_Area_Constant) || 0;
    
    return (proposedMaxBuilding * residentialSplit) + 
           (proposedMaxBuilding * residentialSplit * ancillaryConstant);
  };

  // Helper functions to get correct Max Permissible Area values from FSI Proposal Results
  const getMaxPermissibleAreaPermissible = () => {
    // For commercial and residential, we should use the Max Permissible Area from Land Details Results
    // This should match exactly what the Land Details form calculates
    if (!landResults) return 0;
    
    // Use the exact same calculation as Land Details form
    // For commercial: maxPermissibleArea = maxBuildingPotential + ancillary
    // For residential: maxPermissibleArea = maxBuildingPotential + ancillary
    const maxBuildingPotential = parseFloat(landResults.maxBuildingPotential) || 0;
    const ancillaryArea = parseFloat(landResults.ancillary) || 0;
    
    const totalMaxPermissibleArea = maxBuildingPotential + ancillaryArea;
    
    // For debugging - let's log the values
    console.log('Max Permissible Area Components (Permissible):', {
      maxBuildingPotential,
      ancillaryArea,
      total: totalMaxPermissibleArea,
      fromLandResults: landResults.maxPermissibleArea
    });
    
    return totalMaxPermissibleArea;
  };

  const getMaxPermissibleAreaProposed = () => {
    if (!fsiProposalData) return 0;
    
    // For proposed, use the calculated Max Permissible Area from FSI Proposal Results
    return calculateProposedMaxPermissibleArea();
  };

  if (!savedData) {
    return (
      <div className="card h-100">
        <div className="card-header">
          <h6 className="card-title text-primary mb-0">Revenue Details</h6>
        </div>
        <div className="card-body">
          <p className="text-muted text-center py-4">
            No revenue data available
          </p>
        </div>
      </div>
    );
  }

  // Debug logging
  console.log('RevenueOutput - Zoning Type:', zoningType);
  console.log('RevenueOutput - Saved Data:', savedData);

  return (
    <div className="card h-100">
      <div className="card-header">
        <h6 className="card-title text-primary mb-0">Revenue Details</h6>
      </div>
      <div className="card-body">
        <div className="table-responsive">
          <table className="table table-sm table-bordered table-striped mb-0">
            <thead className="table-light">
              <tr>
                <th className="small fw-semibold">Particulars</th>
                <th className="small fw-semibold text-end">Permissible</th>
                <th className="small fw-semibold text-end">Proposed</th>
              </tr>
            </thead>
            <tbody>
              {/* Rate Display */}
              {zoningType === 'residential' && savedData.residentialRate && (
                <tr>
                  <td className="small fw-medium">Residential Rate</td>
                  <td className="small text-end">₹{formatNumber(parseFloat(savedData.residentialRate))}</td>
                  <td className="small text-end">₹{formatNumber(parseFloat(savedData.residentialRate))}</td>
                </tr>
              )}
              
              {zoningType === 'commercial' && savedData.commercialRate && (
                <tr>
                  <td className="small fw-medium">Commercial Rate</td>
                  <td className="small text-end">₹{formatNumber(parseFloat(savedData.commercialRate))}</td>
                  <td className="small text-end">₹{formatNumber(parseFloat(savedData.commercialRate))}</td>
                </tr>
              )}
              
              {zoningType === 'mixed' && (
                <>
                  {savedData.residentialRate && (
                    <tr>
                      <td className="small fw-medium">Residential Rate</td>
                      <td className="small text-end">₹{formatNumber(parseFloat(savedData.residentialRate))}</td>
                      <td className="small text-end">₹{formatNumber(parseFloat(savedData.residentialRate))}</td>
                    </tr>
                  )}
                  
                  {savedData.commercialRate && (
                    <tr>
                      <td className="small fw-medium">Commercial Rate</td>
                      <td className="small text-end">₹{formatNumber(parseFloat(savedData.commercialRate))}</td>
                      <td className="small text-end">₹{formatNumber(parseFloat(savedData.commercialRate))}</td>
                    </tr>
                  )}
                </>
              )}

              {/* Residential Zoning Calculations */}
              {zoningType === 'residential' && savedData.residentialRate && (
                <>
                  <tr>
                    <td className="small fw-medium">Carpet Area</td>
                    <td className="small text-end">{formatNumber(getMaxPermissibleAreaPermissible() * 0.85)}</td>
                    <td className="small text-end">{formatNumber(getMaxPermissibleAreaProposed() * 0.85)}</td>
                  </tr>
                  <tr>
                    <td className="small fw-medium">Saleable Area</td>
                    <td className="small text-end">{formatNumber(getMaxPermissibleAreaPermissible() * 0.85 * 1.35)}</td>
                    <td className="small text-end">{formatNumber(getMaxPermissibleAreaProposed() * 0.85 * 1.35)}</td>
                  </tr>
                  <tr className="table-primary">
                    <td className="small fw-bold">Revenue</td>
                    <td className="small fw-bold text-end">₹{formatRevenue(parseFloat(savedData.residentialRate) * getMaxPermissibleAreaPermissible() * 0.85 * 1.35)}</td>
                    <td className="small fw-bold text-end">₹{formatRevenue(parseFloat(savedData.residentialRate) * getMaxPermissibleAreaProposed() * 0.85 * 1.35)}</td>
                  </tr>
                </>
              )}

              {/* Commercial Zoning Calculations */}
              {zoningType === 'commercial' && savedData.commercialRate && (
                <>
                  <tr>
                    <td className="small fw-medium">Carpet Area</td>
                    <td className="small text-end">{formatNumber(getMaxPermissibleAreaPermissible() * 0.85)}</td>
                    <td className="small text-end">{formatNumber(getMaxPermissibleAreaProposed() * 0.85)}</td>
                  </tr>
                  <tr>
                    <td className="small fw-medium">Saleable Area</td>
                    <td className="small text-end">{formatNumber(getMaxPermissibleAreaPermissible() * 0.85 * 1.4)}</td>
                    <td className="small text-end">{formatNumber(getMaxPermissibleAreaProposed() * 0.85 * 1.4)}</td>
                  </tr>
                  <tr className="table-primary">
                    <td className="small fw-bold">Revenue</td>
                    <td className="small fw-bold text-end">₹{formatRevenue(parseFloat(savedData.commercialRate) * getMaxPermissibleAreaPermissible() * 0.85 * 1.4)}</td>
                    <td className="small fw-bold text-end">₹{formatRevenue(parseFloat(savedData.commercialRate) * getMaxPermissibleAreaProposed() * 0.85 * 1.4)}</td>
                  </tr>
                  {(() => {
                    // Debug logging for commercial revenue calculation
                    const maxPermissibleArea = getMaxPermissibleAreaPermissible();
                    const commercialRate = parseFloat(savedData.commercialRate);
                    const saleableArea = maxPermissibleArea * 0.85 * 1.4;
                    const revenue = commercialRate * saleableArea;
                    
                    // Calculate what the Max Permissible Area should be to get the expected Saleable Area
                    const expectedSaleableArea = 142799;
                    const expectedMaxPermissibleArea = expectedSaleableArea / (0.85 * 1.4);
                    
                    console.log('Commercial Revenue Calculation Debug:', {
                      maxPermissibleArea,
                      commercialRate,
                      saleableArea,
                      revenue,
                      expectedRevenue: 142799 * 20000,
                      difference: revenue - (142799 * 20000),
                      calculation: `${maxPermissibleArea} * 0.85 * 1.4 = ${saleableArea}`,
                      revenueCalculation: `${saleableArea} * ${commercialRate} = ${revenue}`,
                      expectedMaxPermissibleArea,
                      differenceInMaxPermissibleArea: maxPermissibleArea - expectedMaxPermissibleArea
                    });
                    
                    return null;
                  })()}
                </>
              )}

              {/* Mixed Zoning Calculations */}
              {zoningType === 'mixed' && savedData.residentialRate && savedData.commercialRate && (
                <>
                  <tr>
                    <td className="small fw-medium">Carpet Area Commercial</td>
                    <td className="small text-end">{formatNumber(getCommercialMaxAreaPermissible() * 0.85)}</td>
                    <td className="small text-end">{formatNumber(getCommercialMaxAreaProposed() * 0.85)}</td>
                  </tr>
                  <tr>
                    <td className="small fw-medium">Carpet Area Residential</td>
                    <td className="small text-end">{formatNumber(getResidentialMaxAreaPermissible() * 0.85)}</td>
                    <td className="small text-end">{formatNumber(getResidentialMaxAreaProposed() * 0.85)}</td>
                  </tr>
                  <tr>
                    <td className="small fw-medium">Saleable Area Commercial</td>
                    <td className="small text-end">{formatNumber(getCommercialMaxAreaPermissible() * 0.85 * 1.4)}</td>
                    <td className="small text-end">{formatNumber(getCommercialMaxAreaProposed() * 0.85 * 1.4)}</td>
                  </tr>
                  <tr>
                    <td className="small fw-medium">Saleable Area Residential</td>
                    <td className="small text-end">{formatNumber(getResidentialMaxAreaPermissible() * 0.85 * 1.35)}</td>
                    <td className="small text-end">{formatNumber(getResidentialMaxAreaProposed() * 0.85 * 1.35)}</td>
                  </tr>
                  <tr className="table-primary">
                    <td className="small fw-bold">Revenue</td>
                    <td className="small fw-bold text-end">₹{formatRevenue(
                      (getCommercialMaxAreaPermissible() * 0.85 * 1.4 * parseFloat(savedData.commercialRate)) +
                      (getResidentialMaxAreaPermissible() * 0.85 * 1.35 * parseFloat(savedData.residentialRate))
                    )}</td>
                    <td className="small fw-bold text-end">₹{formatRevenue(
                      (getCommercialMaxAreaProposed() * 0.85 * 1.4 * parseFloat(savedData.commercialRate)) +
                      (getResidentialMaxAreaProposed() * 0.85 * 1.35 * parseFloat(savedData.residentialRate))
                    )}</td>
                  </tr>
                </>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default RevenueOutput; 