
import {
  Activity,
  Database,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";

import StatCard from "../components/StatCard";
import ChartCard from "../components/ChartCard";

const chartData = [
  { name: "DOS", value: 18000 },
  { name: "MQTT", value: 12000 },
  { name: "NMAP", value: 15000 },
  { name: "ARP", value: 10000 },
  { name: "DDOS", value: 8000 },
];

const Dashboard = () => {
  return (
    <div className="dashboard">
      <div className="page-heading">
        <div>
          <span className="eyebrow">SECURITY OVERVIEW</span>
          <h1>Dashboard</h1>
          <p>Monitor IoT network traffic and analyze potential threats.</p>
        </div>

        <div className="system-badge">
          <span className="status-dot"></span>
          ML model dashboard
        </div>
      </div>

      <div className="stats-grid">
        <StatCard
          title="Dataset Records"
          value="123,117"
          subtitle="RT-IoT2022 dataset"
          icon={Database}
          color="blue"
        />

        <StatCard
          title="Attack Classes"
          value="12"
          subtitle="Supported target classes"
          icon={ShieldAlert}
          color="red"
        />

        <StatCard
          title="Model Accuracy"
          value="99.85%"
          subtitle="Reported baseline accuracy"
          icon={Activity}
          color="green"
        />

        <StatCard
          title="Detection Engine"
          value="Random Forest"
          subtitle="Supervised ML classifier"
          icon={ShieldCheck}
          color="purple"
        />
      </div>

      <div className="dashboard-grid">
        <ChartCard
          title="Example Attack Distribution"
          data={chartData}
        />

        <div className="info-card">
          <h3>CyberGuard Intelligence</h3>
          <p>
            Machine learning based IoT network traffic
            classification using the RT-IoT2022 dataset.
          </p>

          <div className="info-divider"></div>

          <div className="info-row">
            <span>Algorithm</span>
            <strong>Random Forest</strong>
          </div>

          <div className="info-row">
            <span>Dataset</span>
            <strong>RT-IoT2022</strong>
          </div>

          <div className="info-row">
            <span>Classes</span>
            <strong>12</strong>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
