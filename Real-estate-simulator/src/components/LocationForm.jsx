import { useState, useEffect } from "react";

const RevenueForm = ({ onSave }) => {
  const [formData, setFormData] = useState({
    residentialRate: "",
    commercialRate: "",
  });
  const [landFormData, setLandFormData] = useState(null);

  useEffect(() => {
    const saved = localStorage.getItem("revenueForm");
    if (saved) {
      setFormData(JSON.parse(saved));
    }
    
    const savedLandForm = localStorage.getItem("landDetailsForm");
    if (savedLandForm) {
      setLandFormData(JSON.parse(savedLandForm));
    }
  }, []);
  
  // Listen for land form changes
  useEffect(() => {
    const handleStorageChange = () => {
      const savedLandForm = localStorage.getItem("landDetailsForm");
      if (savedLandForm) {
        setLandFormData(JSON.parse(savedLandForm));
      }
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('landDetailsUpdated', handleStorageChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('landDetailsUpdated', handleStorageChange);
    };
  }, []);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    const zoningType = landFormData?.zoningType;
    let isValid = true;
    
    if (zoningType === "residential") {
      isValid = isValid && formData.residentialRate;
    } else if (zoningType === "commercial") {
      isValid = isValid && formData.commercialRate;
    } else if (zoningType === "mixed") {
      isValid = isValid && formData.residentialRate && formData.commercialRate;
    }
    
    if (!isValid) {
      alert("Please fill in all required fields.");
      return;
    }

    localStorage.setItem("revenueForm", JSON.stringify(formData));
    onSave(formData);
    
    // Dispatch custom event for same-tab updates
    window.dispatchEvent(new CustomEvent('revenueFormUpdated'));
    
    // Also dispatch events for other components that depend on revenue data
    window.dispatchEvent(new CustomEvent('costFormUpdated'));
    
    alert("Revenue details have been saved successfully.");
  };

  const handleUpdate = () => {
    localStorage.setItem("revenueForm", JSON.stringify(formData));
    onSave(formData);
    
    // Dispatch custom event for same-tab updates
    window.dispatchEvent(new CustomEvent('revenueFormUpdated'));
    
    // Also dispatch events for other components that depend on revenue data
    window.dispatchEvent(new CustomEvent('costFormUpdated'));
    
    alert("Revenue details have been updated successfully.");
  };

  return (
    <div className="card h-100">
      <div className="card-header">
        <h5 className="card-title text-primary mb-0">Revenue (On Saleable  Area "₹ Per Sq Ft") </h5>
      </div>
      <div className="card-body">
        <div className="row g-3">

          {landFormData?.zoningType === "residential" && (
            <div className="col-12">
              <label htmlFor="residentialRate" className="form-label">Rate for Residential *</label>
              <input
                type="number"
                className="form-control"
                id="residentialRate"
                value={formData.residentialRate}
                onChange={(e) => handleInputChange("residentialRate", e.target.value)}
                placeholder="Enter residential rate"
                maxLength={250}
              />
            </div>
          )}

          {landFormData?.zoningType === "commercial" && (
            <div className="col-12">
              <label htmlFor="commercialRate" className="form-label">Rate for Commercial *</label>
              <input
                type="number"
                className="form-control"
                id="commercialRate"
                value={formData.commercialRate}
                onChange={(e) => handleInputChange("commercialRate", e.target.value)}
                placeholder="Enter commercial rate"
                maxLength={250}
              />
            </div>
          )}

          {landFormData?.zoningType === "mixed" && (
            <>
              <div className="col-12">
                <label htmlFor="residentialRate" className="form-label">Rate for Residential *</label>
                <input
                  type="number"
                  className="form-control"
                  id="residentialRate"
                  value={formData.residentialRate}
                  onChange={(e) => handleInputChange("residentialRate", e.target.value)}
                  placeholder="Enter residential rate"
                  maxLength={250}
                />
              </div>
              <div className="col-12">
                <label htmlFor="commercialRate" className="form-label">Rate for Commercial *</label>
                <input
                  type="number"
                  className="form-control"
                  id="commercialRate"
                  value={formData.commercialRate}
                  onChange={(e) => handleInputChange("commercialRate", e.target.value)}
                  placeholder="Enter commercial rate"
                  maxLength={250}
                />
              </div>
            </>
          )}

          {!landFormData?.zoningType && (
            <div className="col-12">
              <p className="text-muted text-center py-4">
                Please select zoning type in section 1 to see rate fields
              </p>
            </div>
          )}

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

export default RevenueForm; 