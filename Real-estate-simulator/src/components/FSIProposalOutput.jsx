import { useState, useEffect } from "react";

const FSIProposalOutput = ({ data, landResults, zoningType }) => {
  const [savedData, setSavedData] = useState(null);

  useEffect(() => {
    const saved = localStorage.getItem('fsiProposalData');
    if (saved) {
      setSavedData(JSON.parse(saved));
    }
  }, []);

  // Listen for FSI proposal updates
  useEffect(() => {
    const handleFsiProposalUpdate = () => {
      const saved = localStorage.getItem('fsiProposalData');
      if (saved) {
        setSavedData(JSON.parse(saved));
      }
    };

    window.addEventListener('fsiProposalUpdated', handleFsiProposalUpdate);
    
    return () => {
      window.removeEventListener('fsiProposalUpdated', handleFsiProposalUpdate);
    };
  }, []);

  useEffect(() => {
    if (data) {
      setSavedData(data);
    }
  }, [data]);

  const formatNumber = (num) => {
    return new Intl.NumberFormat('en-IN').format(Math.round(num));
  };

  const getLandDetailsData = () => {
    try {
      const landDetailsForm = localStorage.getItem('landDetailsForm');
      return landDetailsForm ? JSON.parse(landDetailsForm) : {};
    } catch (error) {
      return {};
    }
  };

  const calculateCommercialAncillary = () => {
    const landDetails = getLandDetailsData();
    const proposedMaxBuilding = parseFloat(savedData.Proposed_Max_Building_Potential) || 0;
    const commercialSplit = parseFloat(landDetails.commercialSplit) || 0;
    const ancillaryConstant = parseFloat(savedData.Proposed_Commercial_Ancillary_Area_Constant) || 0;
    
    return proposedMaxBuilding * (commercialSplit / 100) * ancillaryConstant;
  };

  const calculateResidentialAncillary = () => {
    const landDetails = getLandDetailsData();
    const proposedMaxBuilding = parseFloat(savedData.Proposed_Max_Building_Potential) || 0;
    const residentialSplit = parseFloat(landDetails.residentialSplit) || 0;
    const ancillaryConstant = parseFloat(savedData.Proposed_Residential_Ancillary_Area_Constant) || 0;
    
    return proposedMaxBuilding * (residentialSplit / 100) * ancillaryConstant;
  };

  const calculatePermissibleCommercialAncillary = () => {
    const landDetails = getLandDetailsData();
    const maxBuildingPotential = parseFloat(landResults.maxBuildingPotential) || 0;
    const commercialSplit = parseFloat(landDetails.commercialSplit) || 0;
    
    return (maxBuildingPotential * commercialSplit / 100) * 0.8;
  };

  const calculatePermissibleResidentialAncillary = () => {
    const landDetails = getLandDetailsData();
    const maxBuildingPotential = parseFloat(landResults.maxBuildingPotential) || 0;
    const residentialSplit = parseFloat(landDetails.residentialSplit) || 0;
    
    return (maxBuildingPotential * residentialSplit / 100) * 0.6;
  };

  if (!savedData || !landResults) {
    return (
      <div className="card h-100">
        <div className="card-header">
          <h6 className="card-title text-primary mb-0">Permissible and Proposed Results</h6>
        </div>
        <div className="card-body">
          <p className="text-muted text-center py-4">
            No FSI proposal data available
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="card h-100">
      <div className="card-header">
        <h6 className="card-title text-primary mb-0">Permissible and Proposed Results</h6>
      </div>
      <div className="card-body">
        <div className="table-responsive">
          <table className="table table-sm table-bordered table-striped mb-0">
            <thead className="table-light">
              <tr>
                <th className="small fw-semibold">Particulars</th>
                <th className="small fw-semibold text-end">Permissible FSI</th>
                <th className="small fw-semibold text-end">Proposed FSI</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="small fw-medium">Basic FSI</td>
                <td className="small text-end">{formatNumber(parseFloat(landResults.basicFSI) || 0)}</td>
                <td className="small text-end">{formatNumber(parseFloat(savedData.Proposed_Basic_FSI) || 0)}</td>
              </tr>
              
              <tr>
                <td className="small fw-medium">Premium FSI</td>
                <td className="small text-end">{formatNumber(parseFloat(landResults.premium) || 0)}</td>
                <td className="small text-end">{formatNumber(parseFloat(savedData.Proposed_Premium_FSI) || 0)}</td>
              </tr>
              
              <tr>
                <td className="small fw-medium">TDR FSI</td>
                <td className="small text-end">{formatNumber(parseFloat(landResults.tdr) || 0)}</td>
                <td className="small text-end">{formatNumber(parseFloat(savedData.Proposed_TDR_FSI) || 0)}</td>
              </tr>
              
              <tr className="table-light">
                <td className="small fw-semibold">Max Building Potential</td>
                <td className="small fw-semibold text-end">{formatNumber(parseFloat(landResults.maxBuildingPotential) || 0)}</td>
                <td className="small fw-semibold text-end">{formatNumber(parseFloat(savedData.Proposed_Max_Building_Potential) || 0)}</td>
              </tr>
              
              {zoningType === 'residential' && savedData.Proposed_Residential_Ancillary_Area_Constant && (
                <tr>
                  <td className="small fw-medium">Ancillary Area for Residential</td>
                  <td className="small text-end">{formatNumber(parseFloat(landResults.ancillary) || 0)}</td>
                  <td className="small text-end">{formatNumber(
                    (parseFloat(savedData.Proposed_Max_Building_Potential) || 0) * 
                    (parseFloat(savedData.Proposed_Residential_Ancillary_Area_Constant) || 0)
                  )}</td>
                </tr>
              )}
              
              {zoningType === 'commercial' && savedData.Proposed_Commercial_Ancillary_Area_Constant && (
                <tr>
                  <td className="small fw-medium">Ancillary Area for Commercial</td>
                  <td className="small text-end">{formatNumber(parseFloat(landResults.ancillary) || 0)}</td>
                  <td className="small text-end">{formatNumber(
                    (parseFloat(savedData.Proposed_Max_Building_Potential) || 0) * 
                    (parseFloat(savedData.Proposed_Commercial_Ancillary_Area_Constant) || 0)
                  )}</td>
                </tr>
              )}
              
              {zoningType === 'mixed' && (
                <>
                  {savedData.Proposed_Commercial_Ancillary_Area_Constant && (
                    <tr>
                      <td className="small fw-medium">Ancillary Area for Commercial</td>
                      <td className="small text-end">{formatNumber(calculatePermissibleCommercialAncillary())}</td>
                      <td className="small text-end">{formatNumber(
                        (parseFloat(savedData.Proposed_Max_Building_Potential) || 0) * 
                        ((parseFloat(localStorage.getItem('landDetailsForm') ? JSON.parse(localStorage.getItem('landDetailsForm')).commercialSplit : 0) || 0) / 100) * 
                        (parseFloat(savedData.Proposed_Commercial_Ancillary_Area_Constant) || 0)
                      )}</td>
                    </tr>
                  )}
                  {savedData.Proposed_Residential_Ancillary_Area_Constant && (
                    <tr>
                      <td className="small fw-medium">Ancillary Area for Residential</td>
                      <td className="small text-end">{formatNumber(calculatePermissibleResidentialAncillary())}</td>
                      <td className="small text-end">{formatNumber(
                        (parseFloat(savedData.Proposed_Max_Building_Potential) || 0) * 
                        ((parseFloat(localStorage.getItem('landDetailsForm') ? JSON.parse(localStorage.getItem('landDetailsForm')).residentialSplit : 0) || 0) / 100) * 
                        (parseFloat(savedData.Proposed_Residential_Ancillary_Area_Constant) || 0)
                      )}</td>
                    </tr>
                  )}
                  
                  {/* Commercial Max Area */}
                  <tr>
                    <td className="small fw-medium">Commercial Max Area</td>
                    <td className="small text-end">{formatNumber(parseFloat(landResults.commercialMax) || 0)}</td>
                    <td className="small text-end">{formatNumber(
                      (parseFloat(savedData.Proposed_Max_Building_Potential) || 0) * 
                      ((parseFloat(localStorage.getItem('landDetailsForm') ? JSON.parse(localStorage.getItem('landDetailsForm')).commercialSplit : 0) || 0) / 100) +
                      ((parseFloat(savedData.Proposed_Max_Building_Potential) || 0) * 
                      ((parseFloat(localStorage.getItem('landDetailsForm') ? JSON.parse(localStorage.getItem('landDetailsForm')).commercialSplit : 0) || 0) / 100) * 
                      (parseFloat(savedData.Proposed_Commercial_Ancillary_Area_Constant) || 0))
                    )}</td>
                  </tr>
                  
                  {/* Residential Max Area */}
                  <tr>
                    <td className="small fw-medium">Residential Max Area</td>
                    <td className="small text-end">{formatNumber(parseFloat(landResults.residentialMax) || 0)}</td>
                    <td className="small text-end">{formatNumber(
                      (parseFloat(savedData.Proposed_Max_Building_Potential) || 0) * 
                      ((parseFloat(localStorage.getItem('landDetailsForm') ? JSON.parse(localStorage.getItem('landDetailsForm')).residentialSplit : 0) || 0) / 100) +
                      ((parseFloat(savedData.Proposed_Max_Building_Potential) || 0) * 
                      ((parseFloat(localStorage.getItem('landDetailsForm') ? JSON.parse(localStorage.getItem('landDetailsForm')).residentialSplit : 0) || 0) / 100) * 
                      (parseFloat(savedData.Proposed_Residential_Ancillary_Area_Constant) || 0))
                    )}</td>
                  </tr>
                </>
              )}
              
              <tr className="table-primary">
                <td className="small fw-bold">Max Permissible Area</td>
                <td className="small fw-bold text-end">{formatNumber(parseFloat(landResults.maxPermissibleArea) || 0)}</td>
                <td className="small fw-bold text-end">{formatNumber(
                  (parseFloat(savedData.Proposed_Max_Building_Potential) || 0) + 
                  (zoningType === 'commercial' && savedData.Proposed_Commercial_Ancillary_Area_Constant ? 
                    (parseFloat(savedData.Proposed_Max_Building_Potential) || 0) * (parseFloat(savedData.Proposed_Commercial_Ancillary_Area_Constant) || 0) : 0) +
                  (zoningType === 'residential' && savedData.Proposed_Residential_Ancillary_Area_Constant ? 
                    (parseFloat(savedData.Proposed_Max_Building_Potential) || 0) * (parseFloat(savedData.Proposed_Residential_Ancillary_Area_Constant) || 0) : 0) +
                  (zoningType === 'mixed' ? 
                    ((parseFloat(savedData.Proposed_Max_Building_Potential) || 0) * 
                     ((parseFloat(localStorage.getItem('landDetailsForm') ? JSON.parse(localStorage.getItem('landDetailsForm')).commercialSplit : 0) || 0) / 100) * 
                     (parseFloat(savedData.Proposed_Commercial_Ancillary_Area_Constant) || 0)) +
                    ((parseFloat(savedData.Proposed_Max_Building_Potential) || 0) * 
                     ((parseFloat(localStorage.getItem('landDetailsForm') ? JSON.parse(localStorage.getItem('landDetailsForm')).residentialSplit : 0) || 0) / 100) * 
                     (parseFloat(savedData.Proposed_Residential_Ancillary_Area_Constant) || 0)) : 0)
                )}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default FSIProposalOutput; 