import { useState, useEffect } from "react";

const CostOutput = ({ data }) => {
  const [savedData, setSavedData] = useState(null);
  const [landResults, setLandResults] = useState(null);
  const [fsiProposalData, setFsiProposalData] = useState(null);
  const [landFormData, setLandFormData] = useState(null);
  const [revenueData, setRevenueData] = useState(null);
  const [zoningType, setZoningType] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("costForm");
    if (saved) {
      setSavedData(JSON.parse(saved));
    }

    // Get data from other components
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

    const savedRevenue = localStorage.getItem("revenueForm");
    if (savedRevenue) {
      setRevenueData(JSON.parse(savedRevenue));
    }

    const savedZoningType = localStorage.getItem("zoningType");
    if (savedZoningType) {
      setZoningType(savedZoningType.toLowerCase());
    }
  }, []);

  useEffect(() => {
    if (data) {
      setSavedData(data);
    }
  }, [data]);

  // Save calculated values to localStorage whenever they change
  useEffect(() => {
    if (savedData && landResults && revenueData && fsiProposalData) {
      const calculatedValues = {
        permissible: {
          revenue: calculateRevenue(false),
          landCost: parseFloat(savedData.landCost) || 0,
          approvalCost: calculateApprovalCost(false),
          constructionCost: (parseFloat(landResults?.maxPermissibleArea) || 0) * (parseFloat(savedData.constructionRate) || 0),
          administrativeCost: calculateAdministrativeCost(false),
          ancillaryCost: calculateAncillaryCost(false),
          tdrCost: calculateTDRCost(false),
          premiumCost: (parseFloat(landResults?.premium) || 0) * (parseFloat(savedData.governmentLandRate) || 0) * 0.35,
          marketingCost: getMarketingCoefficient() * calculateRevenue(false),
          contingencyCost: (parseFloat(landResults?.maxPermissibleArea) || 0) * (parseFloat(savedData.constructionRate) || 0) * 0.03,
          financeCost: calculateFinanceCost(false),
          miscellaneousCost: calculateMiscellaneousCost(false)
        },
        proposed: {
          revenue: calculateRevenue(true),
          landCost: parseFloat(savedData.landCost) || 0,
          approvalCost: calculateApprovalCost(true),
          constructionCost: calculateProposedMaxPermissibleArea() * (parseFloat(savedData.constructionRate) || 0),
          administrativeCost: calculateAdministrativeCost(true),
          ancillaryCost: calculateAncillaryCost(true),
          tdrCost: calculateTDRCost(true),
          premiumCost: (parseFloat(fsiProposalData?.Proposed_Premium_FSI) || 0) * (parseFloat(savedData.governmentLandRate) || 0) * 0.35,
          marketingCost: getMarketingCoefficient() * calculateRevenue(true),
          contingencyCost: calculateProposedMaxPermissibleArea() * (parseFloat(savedData.constructionRate) || 0) * 0.03,
          financeCost: calculateFinanceCost(true),
          miscellaneousCost: calculateMiscellaneousCost(true)
        }
      };

      // Save to localStorage
      localStorage.setItem("calculatedCostValues", JSON.stringify(calculatedValues));
      
      // Debug logging
      console.log("CostOutput - Saved calculated values to localStorage:", calculatedValues);
    }
  }, [savedData, landResults, revenueData, fsiProposalData, landFormData, zoningType]);

  // Listen for updates from other components
  useEffect(() => {
    const handleLandDetailsUpdate = () => {
      const savedLandResults = localStorage.getItem("landDetailsResults");
      if (savedLandResults) {
        setLandResults(JSON.parse(savedLandResults));
      }
      
      const savedLandForm = localStorage.getItem("landDetailsForm");
      if (savedLandForm) {
        setLandFormData(JSON.parse(savedLandForm));
      }
      
      const savedZoningType = localStorage.getItem("zoningType");
      if (savedZoningType) {
        setZoningType(savedZoningType.toLowerCase());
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
        setRevenueData(JSON.parse(savedRevenue));
      }
    };

    const handleCostFormUpdate = () => {
      const savedCostForm = localStorage.getItem("costForm");
      if (savedCostForm) {
        setSavedData(JSON.parse(savedCostForm));
      }
    };

    window.addEventListener('landDetailsUpdated', handleLandDetailsUpdate);
    window.addEventListener('fsiProposalUpdated', handleFsiProposalUpdate);
    window.addEventListener('revenueFormUpdated', handleRevenueUpdate);
    window.addEventListener('costFormUpdated', handleCostFormUpdate);
    
    return () => {
      window.removeEventListener('landDetailsUpdated', handleLandDetailsUpdate);
      window.removeEventListener('fsiProposalUpdated', handleFsiProposalUpdate);
      window.removeEventListener('revenueFormUpdated', handleRevenueUpdate);
      window.removeEventListener('costFormUpdated', handleCostFormUpdate);
    };
  }, []);

  const formatNumber = (num) => {
    return new Intl.NumberFormat('en-IN').format(Math.round(num));
  };

  // Helper functions for calculations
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

  const calculateRevenue = (isProposed = false) => {
    if (!revenueData || !landResults) return 0;
    
    if (zoningType === 'residential' && revenueData.residentialRate) {
      const maxPermissibleArea = isProposed ? calculateProposedMaxPermissibleArea() : getMaxPermissibleAreaPermissible();
      const carpetArea = maxPermissibleArea * 0.85;
      const saleableArea = carpetArea * 1.35;
      return saleableArea * parseFloat(revenueData.residentialRate);
    } else if (zoningType === 'commercial' && revenueData.commercialRate) {
      const maxPermissibleArea = isProposed ? calculateProposedMaxPermissibleArea() : getMaxPermissibleAreaPermissible();
      const carpetArea = maxPermissibleArea * 0.85;
      const saleableArea = carpetArea * 1.4;
      return saleableArea * parseFloat(revenueData.commercialRate);
    } else if (zoningType === 'mixed' && revenueData.residentialRate && revenueData.commercialRate) {
      // Use the same logic as LocationOutput.jsx for mixed zoning
      if (isProposed) {
        return (getCommercialMaxAreaProposed() * 0.85 * 1.4 * parseFloat(revenueData.commercialRate)) +
               (getResidentialMaxAreaProposed() * 0.85 * 1.35 * parseFloat(revenueData.residentialRate));
      } else {
        return (getCommercialMaxAreaPermissible() * 0.85 * 1.4 * parseFloat(revenueData.commercialRate)) +
               (getResidentialMaxAreaPermissible() * 0.85 * 1.35 * parseFloat(revenueData.residentialRate));
      }
    }
    return 0;
  };

  // Helper functions for mixed zoning revenue calculation (same as LocationOutput.jsx)
  const getCommercialMaxAreaPermissible = () => {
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

  const calculateAncillaryArea = (isProposed = false) => {
    if (!landResults) return 0;
    
    if (zoningType === 'residential') {
      return parseFloat(landResults.ancillary) || 0;
    } else if (zoningType === 'commercial') {
      return parseFloat(landResults.ancillary) || 0;
    } else if (zoningType === 'mixed') {
      const commercialAncillary = parseFloat(landResults.commercialMax) || 0;
      const residentialAncillary = parseFloat(landResults.residentialMax) || 0;
      return commercialAncillary + residentialAncillary;
    }
    return 0;
  };

  const calculateAncillaryCost = (isProposed = false) => {
    const govtLandRate = parseFloat(savedData?.governmentLandRate) || 0;
    
    // Check if location is Pune or Thane
    const location = landFormData?.location?.toLowerCase() || '';
    const isPuneOrThane = location === 'pune' || location === 'thane';
    
    let ancillaryArea = 0;
    let factor = isPuneOrThane ? 0.15 : 0.10; // Factor based on location for all zoning types
    
    if (zoningType === 'mixed') {
      if (isProposed) {
        // For proposed, calculate ancillary areas using the same formulas as FSI Proposal Results
        const proposedMaxBuilding = parseFloat(fsiProposalData?.Proposed_Max_Building_Potential) || 0;
        const commercialSplit = (parseFloat(landFormData?.commercialSplit) || 0) / 100;
        const residentialSplit = (parseFloat(landFormData?.residentialSplit) || 0) / 100;
        const commercialAncillaryConstant = parseFloat(fsiProposalData?.Proposed_Commercial_Ancillary_Area_Constant) || 0;
        const residentialAncillaryConstant = parseFloat(fsiProposalData?.Proposed_Residential_Ancillary_Area_Constant) || 0;
        
        // Use the same formulas as in FSI Proposal Results
        const commercialAncillary = (proposedMaxBuilding * commercialSplit) * commercialAncillaryConstant;
        const residentialAncillary = (proposedMaxBuilding * residentialSplit) * residentialAncillaryConstant;
        
        ancillaryArea = commercialAncillary + residentialAncillary;
      } else {
        // For permissible, use ancillary areas from Land Details Results
        const commercialAncillary = (parseFloat(landResults?.maxBuildingPotential) || 0) * 
          ((parseFloat(landFormData?.commercialSplit) || 0) / 100) * 0.8;
        const residentialAncillary = (parseFloat(landResults?.maxBuildingPotential) || 0) * 
          ((parseFloat(landFormData?.residentialSplit) || 0) / 100) * 0.6;
        
        ancillaryArea = commercialAncillary + residentialAncillary;
      }
    } else if (zoningType === 'residential') {
      if (isProposed) {
        // For proposed residential, use Ancillary Area for Residential from Proposed FSI Results
        const proposedMaxBuilding = parseFloat(fsiProposalData?.Proposed_Max_Building_Potential) || 0;
        const residentialAncillaryConstant = parseFloat(fsiProposalData?.Proposed_Residential_Ancillary_Area_Constant) || 0;
        ancillaryArea = proposedMaxBuilding * residentialAncillaryConstant;
      } else {
        // For permissible residential, use Ancillary Area for Residential from Permissible FSI Results
        ancillaryArea = parseFloat(landResults?.ancillary) || 0;
      }
    } else if (zoningType === 'commercial') {
      if (isProposed) {
        // For proposed commercial, use Ancillary Area for Commercial from Proposed FSI Results
        const proposedMaxBuilding = parseFloat(fsiProposalData?.Proposed_Max_Building_Potential) || 0;
        const commercialAncillaryConstant = parseFloat(fsiProposalData?.Proposed_Commercial_Ancillary_Area_Constant) || 0;
        ancillaryArea = proposedMaxBuilding * commercialAncillaryConstant;
      } else {
        // For permissible commercial, use Ancillary Area for Commercial from Permissible FSI Results
        ancillaryArea = parseFloat(landResults?.ancillary) || 0;
      }
    }
    
    // Debug logging
    console.log('Ancillary Cost Calculation:', {
      isProposed,
      ancillaryArea,
      govtLandRate,
      location,
      isPuneOrThane,
      zoningType,
      factor,
      result: ancillaryArea * govtLandRate * factor
    });
    
    return ancillaryArea * govtLandRate * factor;
  };

  const calculateTDRCost = (isProposed = false) => {
    const tdrRate = parseFloat(savedData?.tdrCost) || 0; // This is now TDR Rate from form
    
    if (isProposed) {
      // TDR Cost for Proposed = TDR Rate * TDR FSI for Proposed from FSI Proposal Results
      const proposedTDRFSI = parseFloat(fsiProposalData?.Proposed_TDR_FSI) || 0;
      return tdrRate * proposedTDRFSI;
    } else {
      // TDR Cost for Permissible = TDR Rate * TDR FSI for Permissible from FSI Proposal Results
      const permissibleTDRFSI = parseFloat(landResults?.tdr) || 0;
      return tdrRate * permissibleTDRFSI;
    }
  };

  const calculateTotalCost = (isProposed = false) => {
    const landCost = parseFloat(savedData?.landCost) || 0;
    const approvalCost = calculateApprovalCost(isProposed);
    const constructionCost = isProposed ? 
      calculateProposedMaxPermissibleArea() * (parseFloat(savedData?.constructionRate) || 0) :
      (parseFloat(landResults?.maxPermissibleArea) || 0) * (parseFloat(savedData?.constructionRate) || 0);
    const administrativeCost = calculateAdministrativeCost(isProposed);
    const ancillaryCost = calculateAncillaryCost(isProposed);
    const tdrCost = calculateTDRCost(isProposed);
    const premiumCost = isProposed ?
      (parseFloat(fsiProposalData?.Proposed_Premium_FSI) || 0) * (parseFloat(savedData?.governmentLandRate) || 0) * 0.35 :
      (parseFloat(landResults?.premium) || 0) * (parseFloat(savedData?.governmentLandRate) || 0) * 0.35;
    const marketingCost = calculateRevenue(isProposed) * getMarketingCoefficient();
    const contingencyCost = constructionCost * 0.03;
    const financeCost = calculateFinanceCost(isProposed);
    const miscellaneousCost = calculateMiscellaneousCost(isProposed);
    
    return landCost + approvalCost + constructionCost + administrativeCost + 
           ancillaryCost + tdrCost + premiumCost + marketingCost + 
           contingencyCost + financeCost + miscellaneousCost;
  };

  const getMarketingCoefficient = () => {
    const coeff = parseFloat(savedData?.marketingCoefficient);
    if (!isNaN(coeff) && coeff >= 0.05 && coeff <= 0.08) {
      return coeff;
    }
    return 0.05; // fallback default
  };

  // Helper functions for Max Permissible Area calculations (same as FSIProposalOutput.jsx)
  const getMaxPermissibleAreaPermissible = () => {
    // For commercial and residential, we should use the Max Permissible Area from Land Details Results
    // This should match exactly what the Land Details form calculates
    if (!landResults) return 0;
    
    // For mixed zoning, use the pre-calculated maxPermissibleArea from Land Details form
    // This ensures consistency with the Land Details calculations
    const savedZoningType = localStorage.getItem("zoningType")?.toLowerCase();
    if (savedZoningType === 'mixed') {
      return parseFloat(landResults.maxPermissibleArea) || 0;
    }
    
    // Use the exact same calculation as Land Details form
    // For commercial: maxPermissibleArea = maxBuildingPotential + ancillary
    // For residential: maxPermissibleArea = maxBuildingPotential + ancillary
    const maxBuildingPotential = parseFloat(landResults.maxBuildingPotential) || 0;
    const ancillaryArea = parseFloat(landResults.ancillary) || 0;
    
    const totalMaxPermissibleArea = maxBuildingPotential + ancillaryArea;
    
    return totalMaxPermissibleArea;
  };

  const getMaxPermissibleAreaProposed = () => {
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

  // Helper functions for cost calculations with new formulas
  const calculateApprovalCost = (isProposed = false) => {
    const approvalCostFromForm = parseFloat(savedData?.approvalCost) || 0;
    const maxPermissibleAreaProposed = getMaxPermissibleAreaProposed();
    const maxPermissibleAreaPermissible = getMaxPermissibleAreaPermissible();
    
    if (isProposed) {
      return approvalCostFromForm;
    } else {
      if (maxPermissibleAreaProposed > 0) {
        return (approvalCostFromForm / maxPermissibleAreaProposed) * maxPermissibleAreaPermissible;
      }
      return approvalCostFromForm;
    }
  };

  const calculateAdministrativeCost = (isProposed = false) => {
    const administrativeCostFromForm = parseFloat(savedData?.administrativeCost) || 0;
    const maxPermissibleAreaProposed = getMaxPermissibleAreaProposed();
    const maxPermissibleAreaPermissible = getMaxPermissibleAreaPermissible();
    
    if (isProposed) {
      return administrativeCostFromForm;
    } else {
      if (maxPermissibleAreaProposed > 0) {
        return (administrativeCostFromForm / maxPermissibleAreaProposed) * maxPermissibleAreaPermissible;
      }
      return administrativeCostFromForm;
    }
  };

  const calculateFinanceCost = (isProposed = false) => {
    const financeCostFromForm = parseFloat(savedData?.financeCost) || 0;
    const maxPermissibleAreaProposed = getMaxPermissibleAreaProposed();
    const maxPermissibleAreaPermissible = getMaxPermissibleAreaPermissible();
    
    if (isProposed) {
      return financeCostFromForm;
    } else {
      if (maxPermissibleAreaProposed > 0) {
        return (financeCostFromForm / maxPermissibleAreaProposed) * maxPermissibleAreaPermissible;
      }
      return financeCostFromForm;
    }
  };

  const calculateMiscellaneousCost = (isProposed = false) => {
    const miscellaneousCostFromForm = parseFloat(savedData?.miscellaneousCost) || 0;
    const maxPermissibleAreaProposed = getMaxPermissibleAreaProposed();
    const maxPermissibleAreaPermissible = getMaxPermissibleAreaPermissible();
    
    if (isProposed) {
      return miscellaneousCostFromForm;
    } else {
      if (maxPermissibleAreaProposed > 0) {
        return (miscellaneousCostFromForm / maxPermissibleAreaProposed) * maxPermissibleAreaPermissible;
      }
      return miscellaneousCostFromForm;
    }
  };

  if (!savedData) {
    return (
      <div className="card h-100">
        <div className="card-header">
          <h6 className="card-title text-primary mb-0">Cost Details</h6>
        </div>
        <div className="card-body">
          <p className="text-muted text-center py-4">
            No cost data available
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="card h-100">
      <div className="card-header">
        <h6 className="card-title text-primary mb-0">Cost Details</h6>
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
              <tr>
                <td className="small fw-medium">Land Cost</td>
                <td className="small text-end">₹{formatNumber(parseFloat(savedData.landCost) || 0)}</td>
                <td className="small text-end">₹{formatNumber(parseFloat(savedData.landCost) || 0)}</td>
              </tr>
              
              <tr>
                <td className="small fw-medium">Approval Cost</td>
                <td className="small text-end">₹{formatNumber(calculateApprovalCost(false))}</td>
                <td className="small text-end">₹{formatNumber(calculateApprovalCost(true))}</td>
              </tr>
              
              <tr>
                <td className="small fw-medium">Construction Cost</td>
                <td className="small text-end">₹{formatNumber((parseFloat(landResults?.maxPermissibleArea) || 0) * (parseFloat(savedData.constructionRate) || 0))}</td>
                <td className="small text-end">₹{formatNumber(calculateProposedMaxPermissibleArea() * (parseFloat(savedData.constructionRate) || 0))}</td>
              </tr>
              
              <tr>
                <td className="small fw-medium">Administrative Cost</td>
                <td className="small text-end">₹{formatNumber(calculateAdministrativeCost(false))}</td>
                <td className="small text-end">₹{formatNumber(calculateAdministrativeCost(true))}</td>
              </tr>
              
              <tr>
                <td className="small fw-medium">Ancillary Cost</td>
                <td className="small text-end">₹{formatNumber(calculateAncillaryCost(false))}</td>
                <td className="small text-end">₹{formatNumber(calculateAncillaryCost(true))}</td>
              </tr>
              
              <tr>
                <td className="small fw-medium">TDR Cost</td>
                <td className="small text-end">₹{formatNumber(calculateTDRCost(false))}</td>
                <td className="small text-end">₹{formatNumber(calculateTDRCost(true))}</td>
              </tr>
              
              <tr>
                <td className="small fw-medium">Premium Cost</td>
                <td className="small text-end">₹{formatNumber((parseFloat(landResults?.premium) || 0) * (parseFloat(savedData.governmentLandRate) || 0) * 0.35)}</td>
                <td className="small text-end">₹{formatNumber((parseFloat(fsiProposalData?.Proposed_Premium_FSI) || 0) * (parseFloat(savedData.governmentLandRate) || 0) * 0.35)}</td>
              </tr>
              
              <tr>
                <td className="small fw-medium">Marketing and Selling Cost</td>
                <td className="small text-end">₹{formatNumber(getMarketingCoefficient() * calculateRevenue(false))}</td>
                <td className="small text-end">₹{formatNumber(getMarketingCoefficient() * calculateRevenue(true))}</td>
              </tr>
              
              <tr>
                <td className="small fw-medium">Contingency Cost</td>
                <td className="small text-end">₹{formatNumber((parseFloat(landResults?.maxPermissibleArea) || 0) * (parseFloat(savedData.constructionRate) || 0) * 0.03)}</td>
                <td className="small text-end">₹{formatNumber(calculateProposedMaxPermissibleArea() * (parseFloat(savedData.constructionRate) || 0) * 0.03)}</td>
              </tr>
              
              <tr>
                <td className="small fw-medium">Finance Cost</td>
                <td className="small text-end">₹{formatNumber(calculateFinanceCost(false))}</td>
                <td className="small text-end">₹{formatNumber(calculateFinanceCost(true))}</td>
              </tr>
              
              <tr>
                <td className="small fw-medium">Miscellaneous Cost</td>
                <td className="small text-end">₹{formatNumber(calculateMiscellaneousCost(false))}</td>
                <td className="small text-end">₹{formatNumber(calculateMiscellaneousCost(true))}</td>
              </tr>
            </tbody>
          </table>
        </div>
        
        {/* Cost of Project Section */}
        <div className="mt-4">
          <div className="card">
            <div className="card-header">
              <h6 className="card-title text-primary mb-0">Cost of Project</h6>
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
                    <tr className="table-primary">
                      <td className="small fw-bold">Total Cost of Project</td>
                      <td className="small fw-bold text-end">₹{formatNumber(calculateTotalCost(false))}</td>
                      <td className="small fw-bold text-end">₹{formatNumber(calculateTotalCost(true))}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CostOutput; 