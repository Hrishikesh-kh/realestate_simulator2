import { useState, useEffect } from "react";
import { Info, ExternalLink } from "lucide-react";

const LandDetailsForm = ({ onCalculate }) => {
  const [formData, setFormData] = useState({
    clientName: "",
    phoneNumber: "",
    location: "",
    latitude: "",
    longitude: "",
    netPlotArea: "",
    zoningType: "",
    commercialSplit: "",
    residentialSplit: "",
    ownership: "",
    premiumAmount: "",
    revenueShare: "",
    areaPercentage: "",
    roadWidening: "",
  });

  useEffect(() => {
    const saved = localStorage.getItem("landDetailsForm");
    if (saved) {
      setFormData(JSON.parse(saved));
    }
  }, []);

  const handleInputChange = (field, value) => {
    const newFormData = { ...formData, [field]: value };
    
    if (field === "commercialSplit" || field === "residentialSplit") {
      const commercial = field === "commercialSplit" ? parseFloat(value) || 0 : parseFloat(newFormData.commercialSplit) || 0;
      const residential = field === "residentialSplit" ? parseFloat(value) || 0 : parseFloat(newFormData.residentialSplit) || 0;
      
      if (commercial + residential > 100) {
        // Show error toast
        alert("Commercial and Residential splits cannot exceed 100% combined.");
        return;
      }
    }
    
    setFormData(newFormData);
  };

  const calculateResults = () => {
    const netPlotArea = parseFloat(formData.netPlotArea) || 0;
    const basicFSI = netPlotArea * 1.1;
    
    // Premium calculation
    const premium = formData.roadWidening === "below9" ? 0 : 0.5 * netPlotArea;
    
    // TDR calculation
    let tdr = 0;
    switch (formData.roadWidening) {
      case "below9":
        tdr = 0;
        break;
      case "9-12":
        tdr = 0.4 * netPlotArea;
        break;
      case "12-15":
        tdr = 0.65 * netPlotArea;
        break;
      case "15-24":
        tdr = 0.9 * netPlotArea;
        break;
      case "24-30":
        tdr = 1.15 * netPlotArea;
        break;
      case "30+":
        tdr = 1.4 * netPlotArea;
        break;
    }
    
    const maxBuildingPotential = basicFSI + premium + tdr;
    
    let ancillary = 0;
    let maxPermissibleArea = 0;
    let commercialMax, residentialMax;
    
    if (formData.zoningType === "residential") {
      ancillary = maxBuildingPotential * 0.6;
      maxPermissibleArea = maxBuildingPotential + ancillary;
    } else if (formData.zoningType === "commercial") {
      ancillary = maxBuildingPotential * 0.8;
      maxPermissibleArea = maxBuildingPotential + ancillary;
    } else if (formData.zoningType === "mixed") {
      const commercialSplit = (parseFloat(formData.commercialSplit) || 0) / 100;
      const residentialSplit = (parseFloat(formData.residentialSplit) || 0) / 100;
      
      // Calculate ancillary areas first
      const ancillaryCommercial = (maxBuildingPotential * commercialSplit) * 0.8;
      const ancillaryResidential = (maxBuildingPotential * residentialSplit) * 0.6;
      
      // Updated Commercial Max calculation: Area of Commercial Ancillary + (Max Building Potential * commercialSplit/100)
      commercialMax = ancillaryCommercial + (maxBuildingPotential * commercialSplit);
      
      // Updated Residential Max calculation: Area of Residential Ancillary + (Max Building Potential * residentialSplit/100)
      residentialMax = ancillaryResidential + (maxBuildingPotential * residentialSplit);
      
      maxPermissibleArea = basicFSI + premium + tdr + ancillaryCommercial + ancillaryResidential;
    }
    
    return {
      netPlotArea,
      basicFSI,
      premium,
      tdr,
      maxBuildingPotential,
      ancillary,
      maxPermissibleArea,
      commercialMax,
      residentialMax,
    };
  };

  const handleSave = () => {
    if (!formData.clientName || !formData.phoneNumber || !formData.location || !formData.netPlotArea || !formData.zoningType || !formData.ownership || !formData.roadWidening) {
      alert("Please fill in all required fields.");
      return;
    }

    // Validate phone number is exactly 10 digits
    if (!/^\d{10}$/.test(formData.phoneNumber)) {
      alert("Phone number must be exactly 10 digits.");
      return;
    }

    if (formData.zoningType === "mixed") {
      const commercial = parseFloat(formData.commercialSplit) || 0;
      const residential = parseFloat(formData.residentialSplit) || 0;
      if (commercial + residential !== 100) {
        alert("Commercial and Residential splits must equal 100%.");
        return;
      }
    }

    const results = calculateResults();
    localStorage.setItem("landDetailsForm", JSON.stringify(formData));
    localStorage.setItem("landDetailsResults", JSON.stringify(results));
    localStorage.setItem("zoningType", formData.zoningType);
    onCalculate(results, formData.zoningType);
    
    // Dispatch custom event for same-tab updates
    window.dispatchEvent(new CustomEvent('landDetailsUpdated'));
    
    // Also dispatch events for other components that depend on land data
    window.dispatchEvent(new CustomEvent('costFormUpdated'));
    
    alert("Land details have been saved successfully.");
  };

  const handleUpdate = () => {
    const results = calculateResults();
    localStorage.setItem("landDetailsForm", JSON.stringify(formData));
    localStorage.setItem("landDetailsResults", JSON.stringify(results));
    localStorage.setItem("zoningType", formData.zoningType);
    onCalculate(results, formData.zoningType);
    
    // Dispatch custom event for same-tab updates
    window.dispatchEvent(new CustomEvent('landDetailsUpdated'));
    
    // Also dispatch events for other components that depend on land data
    window.dispatchEvent(new CustomEvent('costFormUpdated'));
    
    alert("Land details have been updated successfully.");
  };

  return (
    <div className="card h-100">
      <div className="card-header">
        <h5 className="card-title text-primary mb-0">Land Details</h5>
      </div>
      <div className="card-body">
        <div className="row g-3">
          <div className="col-md-6">
            <label htmlFor="clientName" className="form-label">Client Name *</label>
            <input
              type="text"
              className="form-control"
              id="clientName"
              value={formData.clientName}
              onChange={(e) => handleInputChange("clientName", e.target.value)}
              placeholder="Enter client name"
              maxLength={100}
            />
          </div>
          
          <div className="col-md-6">
            <label htmlFor="phoneNumber" className="form-label">Phone Number *</label>
            <input
              type="tel"
              className="form-control"
              id="phoneNumber"
              value={formData.phoneNumber}
              onChange={(e) => {
                // Only allow digits and limit to 10 characters
                const value = e.target.value.replace(/\D/g, '').slice(0, 10);
                handleInputChange("phoneNumber", value);
              }}
              placeholder="Enter 10-digit phone number"
              maxLength={10}
            />
          </div>

          <div className="col-md-6">
            <label htmlFor="location" className="form-label">Location *</label>
            <select 
              className="form-select"
              value={formData.location} 
              onChange={(e) => handleInputChange("location", e.target.value)}
            >
              <option value="">Select location</option>
              <option value="pune">Pune</option>
              <option value="nagpur">Nagpur</option>
              <option value="aurangabad">Aurangabad</option>
              <option value="nashik">Nashik</option>
              <option value="thane">Thane</option>
              <option value="mumbai">Mumbai</option>
              <option value="bangalore">Bangalore</option>
              <option value="delhi-ncr">Delhi NCR</option>
              <option value="chennai">Chennai</option>
              <option value="hyderabad">Hyderabad</option>
              <option value="ahmedabad">Ahmedabad</option>
              <option value="surat">Surat</option>
            </select>
          </div>
          
          <div className="col-md-6">
            <label htmlFor="netPlotArea" className="form-label d-flex align-items-center gap-2">
              Net Plot Area Sq Ft *
              <div className="position-relative d-inline-block">
                <Info 
                  className="text-muted" 
                  style={{ width: '16px', height: '16px', cursor: 'help' }}
                  onMouseEnter={(e) => {
                    const tooltip = e.target.nextElementSibling;
                    if (tooltip) tooltip.style.display = 'block';
                  }}
                  onMouseLeave={(e) => {
                    const tooltip = e.target.nextElementSibling;
                    if (tooltip) tooltip.style.display = 'none';
                  }}
                />
                <div 
                  className="position-absolute bg-dark text-white p-2 rounded shadow-sm"
                  style={{
                    display: 'none',
                    zIndex: 1000,
                    width: '280px',
                    fontSize: '12px',
                    lineHeight: '1.4',
                    top: '-5px',
                    left: '25px',
                    whiteSpace: 'normal'
                  }}
                >
                  Net Plot Area = [Gross_Plot_Area] - [DP_Road_Area] - [Road_Widening_Area] - [Amenity_Space] - [Reservation_Area] - [Open_Space]
                </div>
              </div>
            </label>
            <input
              type="number"
              className="form-control"
              id="netPlotArea"
              value={formData.netPlotArea}
              onChange={(e) => handleInputChange("netPlotArea", e.target.value)}
              placeholder="Enter area in sq ft"
            />
          </div>

          <div className="col-md-6">
            <label htmlFor="latitude" className="form-label">Latitude (Optional)</label>
            <input
              type="text"
              className="form-control"
              id="latitude"
              value={formData.latitude}
              onChange={(e) => handleInputChange("latitude", e.target.value)}
              placeholder="Enter latitude"
            />
          </div>
          
          <div className="col-md-6">
            <label htmlFor="longitude" className="form-label">Longitude (Optional)</label>
            <input
              type="text"
              className="form-control"
              id="longitude"
              value={formData.longitude}
              onChange={(e) => handleInputChange("longitude", e.target.value)}
              placeholder="Enter longitude"
            />
          </div>

          <div className="col-12">
            <label htmlFor="zoningType" className="form-label">Zoning Type *</label>
            <select 
              className="form-select"
              value={formData.zoningType} 
              onChange={(e) => handleInputChange("zoningType", e.target.value)}
            >
              <option value="">Select zoning type</option>
              <option value="residential">Residential</option>
              <option value="commercial">Commercial</option>
              <option value="mixed">Mixed Use</option>
            </select>
          </div>

          {formData.zoningType === "mixed" && (
            <div className="col-12">
              <div className="row g-3 p-3 bg-light rounded">
                <div className="col-md-6">
                  <label htmlFor="commercialSplit" className="form-label">Commercial Split %</label>
                  <input
                    type="number"
                    className="form-control"
                    id="commercialSplit"
                    min="0"
                    max="100"
                    value={formData.commercialSplit}
                    onChange={(e) => handleInputChange("commercialSplit", e.target.value)}
                    placeholder="Enter percentage"
                  />
                </div>
                
                <div className="col-md-6">
                  <label htmlFor="residentialSplit" className="form-label">Residential Split %</label>
                  <input
                    type="number"
                    className="form-control"
                    id="residentialSplit"
                    min="0"
                    max="100"
                    value={formData.residentialSplit}
                    onChange={(e) => handleInputChange("residentialSplit", e.target.value)}
                    placeholder="Enter percentage"
                  />
                </div>
              </div>
            </div>
          )}

          <div className="col-12">
            <label className="form-label">Who owns the land? *</label>
            <div className="form-check">
              <input 
                className="form-check-input" 
                type="radio" 
                name="ownership" 
                id="developer" 
                value="developer"
                checked={formData.ownership === "developer"}
                onChange={(e) => handleInputChange("ownership", e.target.value)}
              />
              <label className="form-check-label" htmlFor="developer">
                Developer-owned
              </label>
            </div>
            <div className="form-check">
              <input 
                className="form-check-input" 
                type="radio" 
                name="ownership" 
                id="jda" 
                value="jda"
                checked={formData.ownership === "jda"}
                onChange={(e) => handleInputChange("ownership", e.target.value)}
              />
              <label className="form-check-label" htmlFor="jda">
                Landowner (Joint Development Agreement)
              </label>
            </div>
          </div>

          {formData.ownership === "jda" && (
            <div className="col-12">
              <div className="row g-3 p-3 bg-light rounded">
                <div className="col-md-4">
                  <label htmlFor="premiumAmount" className="form-label">Premium Amount (Optional)</label>
                  <input
                    type="number"
                    className="form-control"
                    id="premiumAmount"
                    value={formData.premiumAmount}
                    onChange={(e) => handleInputChange("premiumAmount", e.target.value)}
                    placeholder="Enter amount"
                  />
                </div>
                
                <div className="col-md-4">
                  <label htmlFor="revenueShare" className="form-label">Revenue Share % (Optional)</label>
                  <input
                    type="number"
                    className="form-control"
                    id="revenueShare"
                    min="0"
                    max="100"
                    value={formData.revenueShare}
                    onChange={(e) => handleInputChange("revenueShare", e.target.value)}
                    placeholder="Enter percentage"
                  />
                </div>
                
                <div className="col-md-4">
                  <label htmlFor="areaPercentage" className="form-label">Area Percentage (Optional)</label>
                  <input
                    type="number"
                    className="form-control"
                    id="areaPercentage"
                    min="0"
                    max="100"
                    value={formData.areaPercentage}
                    onChange={(e) => handleInputChange("areaPercentage", e.target.value)}
                    placeholder="Enter percentage"
                  />
                </div>
              </div>
            </div>
          )}

          <div className="col-12">
            <label className="form-label">Road Widening *</label>
            <div className="form-check">
              <input 
                className="form-check-input" 
                type="radio" 
                name="roadWidening" 
                id="below9" 
                value="below9"
                checked={formData.roadWidening === "below9"}
                onChange={(e) => handleInputChange("roadWidening", e.target.value)}
              />
              <label className="form-check-label" htmlFor="below9">
                Below 9 m.
              </label>
            </div>
            <div className="form-check">
              <input 
                className="form-check-input" 
                type="radio" 
                name="roadWidening" 
                id="9-12" 
                value="9-12"
                checked={formData.roadWidening === "9-12"}
                onChange={(e) => handleInputChange("roadWidening", e.target.value)}
              />
              <label className="form-check-label" htmlFor="9-12">
                9 m. and above but below 12 m.
              </label>
            </div>
            <div className="form-check">
              <input 
                className="form-check-input" 
                type="radio" 
                name="roadWidening" 
                id="12-15" 
                value="12-15"
                checked={formData.roadWidening === "12-15"}
                onChange={(e) => handleInputChange("roadWidening", e.target.value)}
              />
              <label className="form-check-label" htmlFor="12-15">
                12 m. and above but below 15 m.
              </label>
            </div>
            <div className="form-check">
              <input 
                className="form-check-input" 
                type="radio" 
                name="roadWidening" 
                id="15-24" 
                value="15-24"
                checked={formData.roadWidening === "15-24"}
                onChange={(e) => handleInputChange("roadWidening", e.target.value)}
              />
              <label className="form-check-label" htmlFor="15-24">
                15 m. and above but below 24 m.
              </label>
            </div>
            <div className="form-check">
              <input 
                className="form-check-input" 
                type="radio" 
                name="roadWidening" 
                id="24-30" 
                value="24-30"
                checked={formData.roadWidening === "24-30"}
                onChange={(e) => handleInputChange("roadWidening", e.target.value)}
              />
              <label className="form-check-label" htmlFor="24-30">
                24 and above but below 30 m.
              </label>
            </div>
            <div className="form-check">
              <input 
                className="form-check-input" 
                type="radio" 
                name="roadWidening" 
                id="30+" 
                value="30+"
                checked={formData.roadWidening === "30+"}
                onChange={(e) => handleInputChange("roadWidening", e.target.value)}
              />
              <label className="form-check-label" htmlFor="30+">
                30 and above
              </label>
            </div>
          </div>

          <div className="col-12 pt-3">
            <div className="row g-3">
              <div className="col-6">
                <button onClick={handleSave} className="btn btn-primary w-100">
                  Save
                </button>
              </div>
              <div className="col-6">
                <button onClick={handleUpdate} className="btn btn-secondary w-100">
                  Update
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LandDetailsForm; 