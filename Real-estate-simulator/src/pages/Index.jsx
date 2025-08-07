import { useState } from "react";
import Header from "@/components/Header";
import LandDetailsForm from "@/components/LandDetailsForm";
import LandDetailsOutput from "@/components/LandDetailsOutput";
import FSIProposalForm from "@/components/FSIProposalForm";
import FSIProposalOutput from "@/components/FSIProposalOutput";
import RevenueForm from "@/components/LocationForm";
import RevenueOutput from "@/components/LocationOutput";
import CostForm from "@/components/CostForm";
import CostOutput from "@/components/CostOutput";
import Dashboard from "@/components/Dashboard";

const Index = () => {
  const [landResults, setLandResults] = useState(null);
  const [fsiProposalData, setFSIProposalData] = useState(null);
  const [revenueData, setRevenueData] = useState(null);
  const [costData, setCostData] = useState(null);
  const [showDashboard, setShowDashboard] = useState(false);
  const [zoningType, setZoningType] = useState("");

  const handleLandCalculation = (results, zoning) => {
    setLandResults(results);
    setZoningType(zoning);
  };

  const handleFSIProposalSave = (data) => {
    setFSIProposalData(data);
  };

  const handleRevenueSave = (data) => {
    setRevenueData(data);
  };

  const handleCostSave = (data) => {
    setCostData(data);
  };

  return (
    <div className="min-vh-100 bg-light">
      <Header />
      
      <main className="container-fluid py-4">
        <div className="row g-4">
          {/* Section 1: Land Details */}
          <div className="col-12">
            <div className="row g-4">
              <div className="col-lg-9">
                <LandDetailsForm onCalculate={handleLandCalculation} />
              </div>
              <div className="col-lg-3">
                <LandDetailsOutput results={landResults} />
              </div>
            </div>
          </div>

          {/* Section 1.2: Permissible FSI and Proposed FSI */}
          <div className="col-12">
            <div className="row g-4">
              <div className="col-lg-9">
                <FSIProposalForm 
                  landResults={landResults} 
                  zoningType={zoningType} 
                  onSave={handleFSIProposalSave} 
                />
              </div>
              <div className="col-lg-3">
                <FSIProposalOutput 
                  data={fsiProposalData} 
                  landResults={landResults} 
                  zoningType={zoningType} 
                />
              </div>
            </div>
          </div>

          {/* Section 2: Revenue Details */}
          <div className="col-12">
            <div className="row g-4">
              <div className="col-lg-9">
                <RevenueForm onSave={handleRevenueSave} />
              </div>
              <div className="col-lg-3">
                <RevenueOutput data={revenueData} />
              </div>
            </div>
          </div>

          {/* Section 3: Cost Details */}
          <div className="col-12">
            <div className="row g-4">
              <div className="col-lg-9">
                <CostForm onSave={handleCostSave} />
              </div>
              <div className="col-lg-3">
                <CostOutput data={costData} />
              </div>
            </div>
          </div>

          {/* Dashboard Button */}
          <div className="col-12 text-center pt-4">
            <button 
              className="btn btn-accent btn-lg px-5 py-3 fw-semibold"
              onClick={() => setShowDashboard(true)}
            >
              View Dashboard
            </button>
          </div>
        </div>
      </main>

      {/* Dashboard Modal */}
      <Dashboard 
        isOpen={showDashboard} 
        onClose={() => setShowDashboard(false)} 
      />
    </div>
  );
};

export default Index; 