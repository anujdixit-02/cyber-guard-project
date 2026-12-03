
import { useLocation, useNavigate } from "react-router-dom";
import { ShieldCheck, AlertTriangle, ArrowLeft, Activity } from "lucide-react";

function Results() {
  const location = useLocation();
  const navigate = useNavigate();

  const prediction = location.state?.prediction;
  const submittedAt = location.state?.submittedAt;

  if (!prediction) {
    return (
      <div className="placeholder-page">
        <Activity size={32} />
        <h1>No Prediction Available</h1>
        <p>Submit network traffic from the Analyzer to view prediction results.</p>

        <button
          className="analyze-button"
          onClick={() => navigate("/analyzer")}
        >
          <ArrowLeft size={18} />
          Go to Traffic Analyzer
        </button>
      </div>
    );
  }

  const confidence = Number(prediction.confidence) * 100;

  return (
    <div className="results-page">
      <div className="page-header">
        <div>
          <h1>Prediction Results</h1>
          <p>CyberGuard network traffic classification report.</p>
        </div>
        <ShieldCheck size={32} />
      </div>

      <div className="prediction-result">
        <ShieldCheck size={32} />

        <h2>Classification Complete</h2>

        <div className="result-value">
          <span>Predicted Attack Type</span>
          <h3>{prediction.predicted_attack_type}</h3>
        </div>

        <div className="result-value">
          <span>Model Confidence</span>
          <h3>{confidence.toFixed(2)}%</h3>
        </div>

        <div className="result-value">
          <span>Status</span>
          <h3>{prediction.message || "Classification completed"}</h3>
        </div>

        {submittedAt && (
          <div className="result-value">
            <span>Prediction Time</span>
            <h3>{submittedAt}</h3>
          </div>
        )}
      </div>

      <button
        className="analyze-button"
        onClick={() => navigate("/analyzer")}
      >
        <Activity size={18} />
        Analyze Another Record
      </button>
    </div>
  );
}

export default Results;
