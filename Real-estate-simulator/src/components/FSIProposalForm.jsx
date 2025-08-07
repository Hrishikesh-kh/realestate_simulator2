import { useState, useEffect } from "react";

const FSIProposalForm = ({ landResults, zoningType, onSave }) => {
  const [formData, setFormData] = useState({
    Proposed_Basic_FSI: "",
    Proposed_Premium_FSI: "",
    Proposed_TDR_FSI: "",
    Proposed_Max_Building_Potential: "",
    Proposed_Commercial_Ancillary_Area_Constant: "",
    Proposed_Residential_Ancillary_Area_Constant: "",
  });
  const [savedZoningType, setSavedZoningType] = useState("");

  useEffect(() => {
    const savedData = localStorage.getItem('fsiProposalData');
    if (savedData) {
      setFormData(JSON.parse(savedData));
    }
    
    const savedZoning = localStorage.getItem('zoningType');
    if (savedZoning) {
      setSavedZoningType(savedZoning);
    }
  }, []);

  // Auto-calculate Basic FSI and Max Building Potential
  useEffect(() => {
    if (landResults) {
      const basicFSI = landResults.basicFSI.toString();
      const premiumFSI = parseFloat(formData.Proposed_Premium_FSI) || 0;
      const tdrFSI = parseFloat(formData.Proposed_TDR_FSI) || 0;
      const maxBuildingPotential = (landResults.basicFSI + premiumFSI + tdrFSI).toString();

      setFormData(prev => ({
        ...prev,
        Proposed_Basic_FSI: basicFSI,
        Proposed_Max_Building_Potential: maxBuildingPotential
      }));
    }
  }, [landResults, formData.Proposed_Premium_FSI, formData.Proposed_TDR_FSI]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const validateInput = (field, value, maxValue) => {
    const numValue = parseFloat(value);
    if (isNaN(numValue) || numValue < 0 || numValue > maxValue) {
      alert(`Value must be between 0 and ${maxValue.toFixed(2)}`);
      return false;
    }
    return true;
  };

  const handleSave = () => {
    if (!landResults) {
      alert("Please complete Section 1 first.");
      return;
    }

    // Validate inputs
    if (formData.Proposed_Premium_FSI && !validateInput('Proposed_Premium_FSI', formData.Proposed_Premium_FSI, landResults.premium)) return;
    if (formData.Proposed_TDR_FSI && !validateInput('Proposed_TDR_FSI', formData.Proposed_TDR_FSI, landResults.tdr)) return;
    
    const currentZoning = (zoningType || savedZoningType)?.toLowerCase();
    
    if (currentZoning === 'commercial' && formData.Proposed_Commercial_Ancillary_Area_Constant) {
      if (!validateInput('Proposed_Commercial_Ancillary_Area_Constant', formData.Proposed_Commercial_Ancillary_Area_Constant, 0.8)) return;
    }
    
    if (currentZoning === 'residential' && formData.Proposed_Residential_Ancillary_Area_Constant) {
      if (!validateInput('Proposed_Residential_Ancillary_Area_Constant', formData.Proposed_Residential_Ancillary_Area_Constant, 0.6)) return;
    }
    
    if (currentZoning === 'mixed') {
      if (formData.Proposed_Commercial_Ancillary_Area_Constant && !validateInput('Proposed_Commercial_Ancillary_Area_Constant', formData.Proposed_Commercial_Ancillary_Area_Constant, 0.8)) return;
      if (formData.Proposed_Residential_Ancillary_Area_Constant && !validateInput('Proposed_Residential_Ancillary_Area_Constant', formData.Proposed_Residential_Ancillary_Area_Constant, 0.6)) return;
    }

    localStorage.setItem('fsiProposalData', JSON.stringify(formData));
    onSave(formData);
    
    // Dispatch custom events to trigger recalculation across all interconnected components
    window.dispatchEvent(new CustomEvent('fsiProposalUpdated'));
    
    // Also dispatch events for other components that depend on FSI data
    window.dispatchEvent(new CustomEvent('revenueFormUpdated'));
    window.dispatchEvent(new CustomEvent('costFormUpdated'));
    
    alert("Permissible FSI and Proposed FSI data saved successfully!");
  };

  if (!landResults) {
    return (
      <div className="card">
        <div className="card-body">
                  <h5 className="card-title">Permissible FSI and Proposed FSI (All Areas are in Sq Ft)</h5>
        <p className="text-muted">Please complete Section 1 to access Permissible FSI and Proposed FSI form.</p>
        </div>
      </div>
    );
  }

  const currentZoning = (zoningType || savedZoningType)?.toLowerCase();

  return (
    <div className="card">
      <div className="card-body">
        <h5 className="card-title">Permissible FSI and Proposed FSI (All Areas are in Sq Ft)</h5>
        
        <div className="table-responsive">
          <table className="table table-bordered">
            <thead className="table-light">
              <tr>
                <th className="text-start">Particulars</th>
                <th className="text-start">Permissible FSI</th>
                <th className="text-start">Proposed FSI</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="fw-medium">Basic FSI</td>
                <td>{landResults.basicFSI.toFixed(2)}</td>
                <td>{landResults.basicFSI.toFixed(2)}</td>
              </tr>
              <tr>
                <td className="fw-medium">Premium FSI</td>
                <td>{landResults.premium.toFixed(2)}</td>
                <td>
                  <input
                    type="number"
                    className="form-control form-control-sm"
                    value={formData.Proposed_Premium_FSI}
                    onChange={(e) => handleInputChange('Proposed_Premium_FSI', e.target.value)}
                    placeholder="0.00"
                    max={landResults.premium}
                    step="0.01"
                  />
                </td>
              </tr>
              <tr>
                <td className="fw-medium">TDR FSI</td>
                <td>{landResults.tdr.toFixed(2)}</td>
                <td>
                  <input
                    type="number"
                    className="form-control form-control-sm"
                    value={formData.Proposed_TDR_FSI}
                    onChange={(e) => handleInputChange('Proposed_TDR_FSI', e.target.value)}
                    placeholder="0.00"
                    max={landResults.tdr}
                    step="0.01"
                  />
                </td>
              </tr>
              <tr>
                <td className="fw-medium">Max Building Potential</td>
                <td>{landResults.maxBuildingPotential.toFixed(2)}</td>
                <td>{formData.Proposed_Max_Building_Potential}</td>
              </tr>
              
              {currentZoning === 'residential' && (
                <tr>
                  <td className="fw-medium">Ancillary Area for Residential</td>
                  <td>0.6</td>
                  <td>
                    <input
                      type="number"
                      className="form-control form-control-sm"
                      value={formData.Proposed_Residential_Ancillary_Area_Constant}
                      onChange={(e) => handleInputChange('Proposed_Residential_Ancillary_Area_Constant', e.target.value)}
                      placeholder="Give Value in Percentage"
                      max={0.6}
                      min={0}
                      step="0.01"
                    />
                  </td>
                </tr>
              )}
              
              {currentZoning === 'commercial' && (
                <tr>
                  <td className="fw-medium">Ancillary Area for Commercial</td>
                  <td>0.8</td>
                  <td>
                    <input
                      type="number"
                      className="form-control form-control-sm"
                      value={formData.Proposed_Commercial_Ancillary_Area_Constant}
                      onChange={(e) => handleInputChange('Proposed_Commercial_Ancillary_Area_Constant', e.target.value)}
                      placeholder="Give Value in Percentage"
                      max={0.8}
                      min={0}
                      step="0.01"
                    />
                  </td>
                </tr>
              )}
              
              {currentZoning === 'mixed' && (
                <>
                  <tr>
                    <td className="fw-medium">Ancillary Area for Commercial</td>
                    <td>0.8</td>
                    <td>
                      <input
                        type="number"
                        className="form-control form-control-sm"
                        value={formData.Proposed_Commercial_Ancillary_Area_Constant}
                        onChange={(e) => handleInputChange('Proposed_Commercial_Ancillary_Area_Constant', e.target.value)}
                        placeholder="Give Value in Percentage"
                        max={0.8}
                        min={0}
                        step="0.01"
                      />
                    </td>
                  </tr>
                  <tr>
                    <td className="fw-medium">Ancillary Area for Residential</td>
                    <td>0.6</td>
                    <td>
                      <input
                        type="number"
                        className="form-control form-control-sm"
                        value={formData.Proposed_Residential_Ancillary_Area_Constant}
                        onChange={(e) => handleInputChange('Proposed_Residential_Ancillary_Area_Constant', e.target.value)}
                        placeholder="Give Value in Percentage"
                        max={0.6}
                        min={0}
                        step="0.01"
                      />
                    </td>
                  </tr>
                </>
              )}
            </tbody>
          </table>
        </div>
        
        <div className="mt-3">
          <div className="row g-3">
            <div className="col-6">
              <button onClick={handleSave} className="btn btn-primary w-100">
                Save
              </button>
            </div>
            <div className="col-6">
              <button onClick={handleSave} className="btn btn-secondary w-100">
                Update
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FSIProposalForm; 