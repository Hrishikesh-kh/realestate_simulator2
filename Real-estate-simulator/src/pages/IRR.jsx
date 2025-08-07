import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../components/Header";
import IRRCalculationForm from "../components/IRRCalculationForm";
import IRROnPermissible from "../components/IRROnPermissible";
import IRROnProposed from "../components/IRROnProposed";

const IRR = () => {
  const navigate = useNavigate();
  const [irrResult, setIrrResult] = useState(null);

  const handleGoBack = () => {
    navigate("/");
  };

  const handleIRRCalculate = (result) => {
    setIrrResult(result);
  };

  return (
    <div className="min-vh-100 bg-light">
      <Header />
      <main className="container-fluid py-4">
        <div className="row">
          <div className="col-12">
            {/* Go Back Button */}
            <div className="mb-4">
              <button className="btn btn-outline-secondary" onClick={handleGoBack}>
                <i className="fas fa-arrow-left me-2"></i>
                Go Back
              </button>
            </div>
            {/* IRR Calculator Heading */}
            <div className="text-center mb-5">
              <h1 className="display-4 fw-bold text-primary">IRR Calculator</h1>
              <p className="lead text-muted">Calculate Internal Rate of Return for your real estate project</p>
            </div>
            {/* IRR Calculator Content */}
            <div className="row justify-content-center">
              <div className="col-lg-10">
                <IRRCalculationForm onCalculate={handleIRRCalculate} />
              </div>
            </div>
            {/* IRR on Permissible and Proposed - Side by Side */}
            <div className="row mt-5">
              <div className="col-md-6">
                <IRROnPermissible />
              </div>
              <div className="col-md-6">
                <IRROnProposed />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default IRR; 