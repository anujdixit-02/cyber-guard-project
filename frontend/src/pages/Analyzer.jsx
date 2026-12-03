
import Papa from "papaparse";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  Activity,
  ShieldCheck,
  Loader2,
  AlertCircle,
  Upload,
  FileSpreadsheet,
} from "lucide-react";

import {
  getFeatureSchema,
  predictTraffic,
} from "../services/api";

function Analyzer() {
  const navigate = useNavigate();

  const [schema, setSchema] = useState(null);
  const [formData, setFormData] = useState({});

  const [csvRows, setCsvRows] = useState([]);
  const [selectedRow, setSelectedRow] = useState("");
  const [actualAttack, setActualAttack] = useState("");

  const [loadingSchema, setLoadingSchema] = useState(true);
  const [predicting, setPredicting] = useState(false);

  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  // Load model feature schema
  useEffect(() => {
    const loadSchema = async () => {
      try {
        const data = await getFeatureSchema();

        setSchema(data);

        const initialData = {};

        data.numerical_features.forEach((feature) => {
          initialData[feature] = "";
        });

        Object.entries(data.categorical_features).forEach(
          ([feature, options]) => {
            initialData[feature] = options[0] ?? "";
          }
        );

        setFormData(initialData);
      } catch (err) {
        setError(err.message || "Unable to load feature schema.");
      } finally {
        setLoadingSchema(false);
      }
    };

    loadSchema();
  }, []);

  // Handle manual input changes
  const handleChange = (feature, value) => {
    setFormData((previous) => ({
      ...previous,
      [feature]: value,
    }));

    setResult(null);
    setError("");
  };

  // Populate form using selected CSV record
  const applyCsvRow = (row) => {
    if (!schema || !row) return;

    const newData = {};

    schema.numerical_features.forEach((feature) => {
      newData[feature] = row[feature] ?? "";
    });

    Object.keys(schema.categorical_features).forEach((feature) => {
      newData[feature] = row[feature] ?? "";
    });

    setFormData((previous) => ({
      ...previous,
      ...newData,
    }));

    setActualAttack(row.Attack_type || "");

    setResult(null);
    setError("");
  };

  // Upload and parse CSV
  const handleCsvUpload = (event) => {
    const file = event.target.files?.[0];

    if (!file || !schema) return;

    if (!file.name.toLowerCase().endsWith(".csv")) {
      setError("Please upload a valid CSV file.");
      return;
    }

    setError("");
    setCsvRows([]);
    setSelectedRow("");
    setActualAttack("");

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (header) => header.trim(),

      complete: (results) => {
        if (results.errors.length > 0) {
          setError(
            `CSV parsing warning: ${results.errors[0].message}`
          );
        }

        const requiredFeatures = [
          ...schema.numerical_features,
          ...Object.keys(schema.categorical_features),
        ];

        const validRows = results.data.filter((row) => {
          return requiredFeatures.every(
            (feature) =>
              row[feature] !== undefined &&
              String(row[feature]).trim() !== ""
          );
        });

        if (validRows.length === 0) {
          setError(
            "No valid records found. Check that your CSV contains all 82 model features."
          );
          return;
        }

        setCsvRows(validRows);
        setSelectedRow("0");

        applyCsvRow(validRows[0]);

        setError("");
      },

      error: (err) => {
        setError(err.message || "Unable to read CSV file.");
      },
    });

    // Allow uploading the same file again
    event.target.value = "";
  };

  // Select a different dataset record
  const handleRowSelection = (event) => {
    const index = event.target.value;

    setSelectedRow(index);

    applyCsvRow(csvRows[Number(index)]);
  };

  // Submit traffic record for prediction
  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setResult(null);

    if (!schema) return;

    const missing = schema.numerical_features.filter(
      (feature) =>
        formData[feature] === "" ||
        formData[feature] === undefined
    );

    if (missing.length > 0) {
      setError(
        `Please complete all numerical fields. Missing: ${missing.length}`
      );
      return;
    }

    const payload = {};

    for (const feature of schema.numerical_features) {
      const value = Number(formData[feature]);

      if (!Number.isFinite(value)) {
        setError(`Invalid number for ${feature}`);
        return;
      }

      payload[feature] = value;
    }

    Object.keys(schema.categorical_features).forEach((feature) => {
      payload[feature] = formData[feature];
    });

    try {
      setPredicting(true);

      const prediction = await predictTraffic(payload);

      setResult(prediction);

      navigate("/results", {
        state: {
          prediction,
          actualAttack,
          submittedAt: new Date().toLocaleString(),
        },
      });
    } catch (err) {
      setError(err.message || "Prediction failed.");
    } finally {
      setPredicting(false);
    }
  };

  // Loading screen
  if (loadingSchema) {
    return (
      <div className="placeholder-page">
        Loading model features...
      </div>
    );
  }

  // Schema loading error
  if (!schema) {
    return (
      <div className="placeholder-page">
        <AlertCircle size={24} />
        <h2>Unable to load analyzer</h2>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="analyzer-page">

      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1>Traffic Analyzer</h1>
          <p>
            Analyze IoT network traffic using the CyberGuard
            machine learning model.
          </p>
        </div>

        <Activity size={32} />
      </div>

      {/* Model Information */}
      <div className="analyzer-info">
        <ShieldCheck size={20} />

        <span>
          Model input: {schema.numerical_features.length} numerical
          features and{" "}
          {Object.keys(schema.categorical_features).length}
          {" "}categorical features.
        </span>
      </div>

      {/* Error Message */}
      {error && (
        <div className="analyzer-error">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* CSV Upload Section */}
      <section className="csv-upload-section">

        <div className="csv-heading">
          <FileSpreadsheet size={26} />

          <div>
            <h2>Upload Network Traffic Dataset</h2>
            <p>
              Upload your RT-IoT2022 CSV file to automatically
              populate the traffic features.
            </p>
          </div>
        </div>

        <label className="csv-file-label">
          <Upload size={18} />
          Choose CSV File

          <input
            type="file"
            accept=".csv"
            onChange={handleCsvUpload}
          />
        </label>

        {csvRows.length > 0 && (
          <div className="csv-record-selector">

            <div className="form-group">
              <label htmlFor="dataset-row">
                Select Dataset Record
              </label>

              <select
                id="dataset-row"
                value={selectedRow}
                onChange={handleRowSelection}
              >
                {csvRows.map((row, index) => (
                  <option key={index} value={index}>
                    Record {index + 1}
                  </option>
                ))}
              </select>
            </div>

            <div className="csv-details">
              <p>
                <strong>Total Valid Records:</strong>{" "}
                {csvRows.length}
              </p>

              <p>
                <strong>Actual Attack:</strong>{" "}
                {actualAttack || "Not available"}
              </p>
            </div>

          </div>
        )}
      </section>

      {/* Traffic Analyzer Form */}
      <form
        onSubmit={handleSubmit}
        className="analyzer-form"
      >

        {/* Categorical Features */}
        <section className="analyzer-section">

          <h2>Traffic Configuration</h2>

          <p>
            Select the protocol and service associated with
            the network traffic.
          </p>

          <div className="analyzer-grid">

            {Object.entries(schema.categorical_features).map(
              ([feature, options]) => (
                <div className="form-group" key={feature}>

                  <label htmlFor={feature}>
                    {feature}
                  </label>

                  <select
                    id={feature}
                    value={formData[feature] ?? ""}
                    onChange={(e) =>
                      handleChange(feature, e.target.value)
                    }
                  >
                    {options.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>

                </div>
              )
            )}

          </div>
        </section>

        {/* Numerical Features */}
        <section className="analyzer-section">

          <h2>Numerical Traffic Features</h2>

          <p>
            Enter the measured values for this traffic record.
            CSV upload automatically fills these fields.
          </p>

          <div className="analyzer-grid">

            {schema.numerical_features.map((feature) => (
              <div className="form-group" key={feature}>

                <label htmlFor={feature}>
                  {feature}
                </label>

                <input
                  id={feature}
                  type="number"
                  step="any"
                  value={formData[feature] ?? ""}
                  onChange={(e) =>
                    handleChange(feature, e.target.value)
                  }
                  placeholder={`Enter ${feature}`}
                  required
                />

              </div>
            ))}

          </div>
        </section>

        {/* Prediction Button */}
        <button
          type="submit"
          className="analyze-button"
          disabled={predicting}
        >
          {predicting ? (
            <>
              <Loader2 size={18} className="spin" />
              Analyzing Traffic...
            </>
          ) : (
            <>
              <Activity size={18} />
              Analyze Traffic
            </>
          )}
        </button>

      </form>

    </div>
  );
}

export default Analyzer;
