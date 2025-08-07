import { useState, useEffect } from "react";

const IRROnProposed = () => {
  const [projectDuration, setProjectDuration] = useState(0);
  const [irrFormData, setIrrFormData] = useState({});
  const [baseValues, setBaseValues] = useState({});
  const [irrValue, setIrrValue] = useState(0);
  const [irrLoading, setIrrLoading] = useState(false);
  const [irrError, setIrrError] = useState("");

  useEffect(() => {
    // Function to load IRR form data
    const loadIRRFormData = () => {
      const savedData = localStorage.getItem("irrForm");
      if (savedData) {
        const parsedData = JSON.parse(savedData);
        setProjectDuration(parsedData.projectDuration || 0);
        setIrrFormData(parsedData.formData || {});
      }
    };

    // Function to load base values from page 1
    const loadBaseValues = () => {
      // Get the calculated values from localStorage (saved by CostOutput component)
      const calculatedValues = JSON.parse(localStorage.getItem("calculatedCostValues") || "{}");
      
      if (calculatedValues.proposed) {
        // Use the calculated proposed values from CostOutput
        const newBaseValues = {
          revenue: calculatedValues.proposed.revenue || 0,
          landCost: calculatedValues.proposed.landCost || 0,
          approvalCost: calculatedValues.proposed.approvalCost || 0,
          constructionCost: calculatedValues.proposed.constructionCost || 0,
          administrativeCost: calculatedValues.proposed.administrativeCost || 0,
          ancillaryCost: calculatedValues.proposed.ancillaryCost || 0,
          tdrCost: calculatedValues.proposed.tdrCost || 0,
          premiumCost: calculatedValues.proposed.premiumCost || 0,
          marketingCost: calculatedValues.proposed.marketingCost || 0,
          contingencyCost: calculatedValues.proposed.contingencyCost || 0,
          financeCost: calculatedValues.proposed.financeCost || 0,
          miscellaneousCost: calculatedValues.proposed.miscellaneousCost || 0
        };

        // Debug logging to see what values are being fetched
        // console.log("IRROnProposed - Base Values from calculatedCostValues:", {
        //   calculatedValues,
        //   newBaseValues
        // });

        setBaseValues(newBaseValues);
      } else {
        // Fallback to old method if calculated values are not available
        console.log("IRROnProposed - No calculated values found, using fallback method");
        
        // Get the latest values from localStorage
        const revenueData = JSON.parse(localStorage.getItem("revenueForm") || "{}");
        const costData = JSON.parse(localStorage.getItem("costForm") || "{}");
        const landResults = JSON.parse(localStorage.getItem("landDetailsResults") || "{}");
        const zoningType = localStorage.getItem("zoningType") || "";

        // Calculate proposed revenue based on zoning type
        let proposedRevenue = 0;
        const residentialRate = parseFloat(revenueData.residentialRate) || 0;
        const commercialRate = parseFloat(revenueData.commercialRate) || 0;
        const saleableArea = parseFloat(landResults.saleableArea) || 0;

        if (zoningType === 'residential' && residentialRate) {
          proposedRevenue = saleableArea * residentialRate;
        } else if (zoningType === 'commercial' && commercialRate) {
          proposedRevenue = saleableArea * commercialRate;
        } else if (zoningType === 'mixed' && residentialRate && commercialRate) {
          const residentialRevenue = (saleableArea * 0.7) * residentialRate;
          const commercialRevenue = (saleableArea * 0.3) * commercialRate;
          proposedRevenue = residentialRevenue + commercialRevenue;
        }

        const newBaseValues = {
          revenue: proposedRevenue,
          landCost: parseFloat(costData.landCost) || 0,
          approvalCost: parseFloat(costData.approvalCost) || 0,
          constructionCost: parseFloat(costData.constructionCost) || 0,
          administrativeCost: parseFloat(costData.administrativeCost) || 0,
          ancillaryCost: parseFloat(costData.ancillaryCost) || 0,
          tdrCost: parseFloat(costData.tdrCost) || 0,
          premiumCost: parseFloat(costData.premiumCost) || 0,
          marketingCost: parseFloat(costData.marketingCost) || 0,
          contingencyCost: parseFloat(costData.contingencyCost) || 0,
          financeCost: parseFloat(costData.financeCost) || 0,
          miscellaneousCost: parseFloat(costData.miscellaneousCost) || 0
        };

        console.log("IRROnProposed - Fallback Base Values:", {
          revenueData,
          costData,
          landResults,
          zoningType,
          proposedRevenue,
          newBaseValues
        });

        setBaseValues(newBaseValues);
      }
    };

    // Load data initially
    loadIRRFormData();
    loadBaseValues();

    // Set up interval to check for changes in localStorage
    const interval = setInterval(() => {
      loadIRRFormData();
      loadBaseValues(); // Also reload base values from page 1
    }, 1000); // Check every second

    // Cleanup interval on unmount
    return () => clearInterval(interval);
  }, []);

  // Save results whenever data changes
  useEffect(() => {
    if (projectDuration > 0 && Object.keys(baseValues).length > 0 && Object.keys(irrFormData).length > 0) {
      saveIRRProposedResults();
    }
  }, [projectDuration, baseValues, irrFormData]);

  // Remove automatic IRR calculation - will be triggered by button click only

  const formatNumber = (num) => {
    return new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(num);
  };

  const calculateYearlyValue = (costType, year) => {
    let formKey;
    switch(costType) {
      case 'revenue':
        formKey = 'cashflow';
        break;
      case 'landCost':
        formKey = 'landcost';
        break;
      case 'approvalCost':
        formKey = 'approvalcost';
        break;
      case 'constructionCost':
        formKey = 'constructioncost';
        break;
      case 'administrativeCost':
        formKey = 'administrativecost';
        break;
      case 'ancillaryCost':
        formKey = 'ancillarycost';
        break;
      case 'tdrCost':
        formKey = 'tdrcost';
        break;
      case 'premiumCost':
        formKey = 'premiumcost';
        break;
      case 'marketingCost':
        formKey = 'marketingcost';
        break;
      case 'contingencyCost':
        formKey = 'contingencycost';
        break;
      case 'financeCost':
        formKey = 'financecost';
        break;
      case 'miscellaneousCost':
        formKey = 'miscellaneouscost';
        break;
      default:
        formKey = costType.toLowerCase();
    }

    const percentage = irrFormData[formKey]?.[year] || 0;
    const baseValue = baseValues[costType] || 0;
    const result = (baseValue * percentage) / 100;
    
    // Debug logging for miscellaneous cost
    // if (costType === 'miscellaneousCost') {
    //   console.log(`IRROnProposed - Miscellaneous Cost Year ${year}:`, {
    //     formKey,
    //     percentage,
    //     baseValue,
    //     result,
    //     irrFormData: irrFormData[formKey]
    //   });
    // }
    
    return result;
  };

  const calculateTotal = (costType) => {
    let total = 0;
    for (let year = 0; year <= projectDuration; year++) {
      total += calculateYearlyValue(costType, year);
    }
    return total;
  };

  if (!projectDuration || Object.keys(baseValues).length === 0) {
    return (
      <div className="card">
        <div className="card-header">
          <h5 className="mb-0 text-primary">
            <i className="fas fa-chart-line me-2"></i>
            IRR on Proposed
          </h5>
        </div>
        <div className="card-body">
          <div className="alert alert-info">
            Please complete the IRR Calculation Form above to view the results.
          </div>
        </div>
      </div>
    );
  }

  const revenueTypes = [
    { key: 'revenue', label: 'Cashflow' },
    { key: 'revenue', label: 'Total sales in flow' } // Same as Cashflow
  ];

  const costTypes = [
    { key: 'landCost', label: 'Land Cost' },
    { key: 'approvalCost', label: 'Approval Cost' },
    { key: 'constructionCost', label: 'Construction Cost' },
    { key: 'administrativeCost', label: 'Administrative Cost' },
    { key: 'ancillaryCost', label: 'Ancillary Cost' },
    { key: 'tdrCost', label: 'TDR Cost' },
    { key: 'premiumCost', label: 'Premium Cost' },
    { key: 'marketingCost', label: 'Marketing and Selling Cost' },
    { key: 'contingencyCost', label: 'Contingency Cost' },
    { key: 'financeCost', label: 'Finance Cost' },
    { key: 'miscellaneousCost', label: 'Miscellaneous Cost' }
  ];

  // Calculate Cost of Project (sum of all costs from Land Cost to Miscellaneous Cost)
  const calculateCostOfProject = (year) => {
    const costKeys = ['landCost', 'approvalCost', 'constructionCost', 'administrativeCost', 'ancillaryCost', 'tdrCost', 'premiumCost', 'marketingCost', 'contingencyCost', 'financeCost', 'miscellaneousCost'];
    return costKeys.reduce((total, costKey) => {
      return total + calculateYearlyValue(costKey, year);
    }, 0);
  };

  const calculateTotalCostOfProject = () => {
    let total = 0;
    for (let year = 0; year <= projectDuration; year++) {
      total += calculateCostOfProject(year);
    }
    return total;
  };

  // Calculate Net Cash Generation for each year
  const calculateNetCashGeneration = (year) => {
    const cashflow = calculateYearlyValue('revenue', year);
    const costOfProject = calculateCostOfProject(year);
    return cashflow - costOfProject;
  };

  const calculateTotalNetCashGeneration = () => {
    let total = 0;
    for (let year = 0; year <= projectDuration; year++) {
      total += calculateNetCashGeneration(year);
    }
    return total;
  };

  // Calculate IRR using backend API
  const calculateIRR = async () => {
    if (projectDuration <= 0) return;

    setIrrLoading(true);
    setIrrError("");

    try {
      // Prepare cash flows array
      const cashFlows = [];
      for (let year = 0; year <= projectDuration; year++) {
        cashFlows.push(calculateNetCashGeneration(year));
      }

      const response = await fetch('http://192.168.1.67:8000/calculate-irr', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          cash_flows: cashFlows,
          project_duration: projectDuration
        })
      });

      console.log("IRROnProposed - Cash flows:", {
        cash_flows: cashFlows,
        project_duration: projectDuration
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setIrrValue(data.irr_percentage);
        console.log("IRROnProposed - IRR calculated:", data);
      } else {
        setIrrError(data.message || "Failed to calculate IRR");
        setIrrValue(0);
      }
    } catch (error) {
      console.error("IRROnProposed - Error calculating IRR:", error);
      setIrrError("Failed to connect to IRR calculation service");
      setIrrValue(0);
    } finally {
      setIrrLoading(false);
    }
  };

  // Save IRR Proposed results to localStorage
  const saveIRRProposedResults = () => {
    if (projectDuration > 0 && Object.keys(baseValues).length > 0) {
      const results = {
        projectDuration,
        revenueTypes: revenueTypes.map(({ key, label }) => ({
          key,
          label,
          yearlyValues: Array.from({ length: projectDuration + 1 }, (_, year) => ({
            year,
            value: calculateYearlyValue(key, year)
          })),
          total: calculateTotal(key)
        })),
        costTypes: costTypes.map(({ key, label }) => ({
          key,
          label,
          yearlyValues: Array.from({ length: projectDuration + 1 }, (_, year) => ({
            year,
            value: calculateYearlyValue(key, year)
          })),
          total: calculateTotal(key)
        })),
        costOfProject: {
          yearlyValues: Array.from({ length: projectDuration + 1 }, (_, year) => ({
            year,
            value: calculateCostOfProject(year)
          })),
          total: calculateTotalCostOfProject()
        },
        baseValues,
        irrFormData,
        timestamp: new Date().toISOString()
      };

      localStorage.setItem("irrProposedResults", JSON.stringify(results));
      // console.log("IRROnProposed - Saved results to localStorage:", results);
    }
  };

  return (
    <div className="card">
      <div className="card-header">
        <h5 className="mb-0 text-primary">
          <i className="fas fa-chart-line me-2"></i>
          IRR on Proposed
        </h5>
      </div>
             <div className="card-body">
         {/* Revenue Table */}
         <div className="table-responsive mb-4">
           <table className="table table-bordered table-hover">
             <thead className="table-success">
               <tr>
                 <th>Revenue Type</th>
                 {Array.from({ length: projectDuration + 1 }, (_, year) => (
                   <th key={year} className="text-center">Year {year}</th>
                 ))}
                 <th className="text-center">Total</th>
               </tr>
             </thead>
             <tbody>
               {revenueTypes.map(({ key, label }) => (
                 <tr key={label}>
                   <td className="fw-bold">{label}</td>
                   {Array.from({ length: projectDuration + 1 }, (_, year) => (
                     <td key={year} className="text-end">
                       ₹{formatNumber(calculateYearlyValue(key, year))}
                     </td>
                   ))}
                   <td className="text-end fw-bold">
                     ₹{formatNumber(calculateTotal(key))}
                   </td>
                 </tr>
               ))}
             </tbody>
           </table>
         </div>

         {/* Cost Table */}
         <div className="table-responsive">
           <table className="table table-bordered table-hover">
             <thead className="table-primary">
               <tr>
                 <th>Cost Type</th>
                 {Array.from({ length: projectDuration + 1 }, (_, year) => (
                   <th key={year} className="text-center">Year {year}</th>
                 ))}
                 <th className="text-center">Total</th>
               </tr>
             </thead>
             <tbody>
               {costTypes.map(({ key, label }) => (
                 <tr key={key}>
                   <td className="fw-bold">{label}</td>
                   {Array.from({ length: projectDuration + 1 }, (_, year) => (
                     <td key={year} className="text-end">
                       ₹{formatNumber(calculateYearlyValue(key, year))}
                     </td>
                   ))}
                   <td className="text-end fw-bold">
                     ₹{formatNumber(calculateTotal(key))}
                   </td>
                 </tr>
               ))}
               {/* Cost of Project Row */}
               <tr className="table-primary">
                 <td className="fw-bold">Cost of project</td>
                 {Array.from({ length: projectDuration + 1 }, (_, year) => (
                   <td key={year} className="text-end fw-bold">
                     ₹{formatNumber(calculateCostOfProject(year))}
                   </td>
                 ))}
                 <td className="text-end fw-bold">
                   ₹{formatNumber(calculateTotalCostOfProject())}
                 </td>
               </tr>
                           </tbody>
            </table>
          </div>

          {/* IRR Calculation Table */}
          <div className="table-responsive mt-4">
            <table className="table table-bordered table-hover">
              <thead className="table-warning">
                <tr>
                  <th>IRR Calculation</th>
                  {Array.from({ length: projectDuration + 1 }, (_, year) => (
                    <th key={year} className="text-center">Year {year}</th>
                  ))}
                  <th className="text-center">Total</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="fw-bold">Net Cash Generation</td>
                  {Array.from({ length: projectDuration + 1 }, (_, year) => (
                    <td key={year} className="text-end">
                      ₹{formatNumber(calculateNetCashGeneration(year))}
                    </td>
                  ))}
                  <td className="text-end fw-bold">
                    ₹{formatNumber(calculateTotalNetCashGeneration())}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Project IRR Display */}
          <div className="mt-4">
            <div className="alert alert-warning">
              <div className="row">
                <div className="col-md-6">
                  <h5 className="mb-0">Project IRR</h5>
                  {irrError && <small className="text-danger">{irrError}</small>}
                </div>
                <div className="col-md-6 text-end">
                  <div className="d-flex justify-content-end align-items-center">
                    <button 
                      className="btn btn-primary btn-sm me-3"
                      onClick={calculateIRR}
                      disabled={irrLoading || projectDuration <= 0}
                    >
                      {irrLoading ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                          Calculating...
                        </>
                      ) : (
                        'Calculate IRR'
                      )}
                    </button>
                    <h5 className="mb-0">
                      {irrValue > 0 ? `${irrValue.toFixed(2)}%` : '0.00%'}
                    </h5>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
     </div>
   );
 };

export default IRROnProposed; 