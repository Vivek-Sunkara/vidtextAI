import React from 'react';
import {
  Chart as ChartJS,
  ArcElement,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { Pie, Bar } from 'react-chartjs-2';
import '../styles/Analytics.css';

ChartJS.register(
  ArcElement,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const Analytics = ({ data }) => {
  if (!data) return null;

  // Speaker Statistics Chart
  const speakerData = {
    labels: data.speakerStats?.map((s) => s.speaker) || [],
    datasets: [
      {
        label: 'Speaking Time (%)',
        data: data.speakerStats?.map((s) => s.percentage) || [],
        backgroundColor: [
          'rgba(255, 99, 132, 0.6)',
          'rgba(54, 162, 235, 0.6)',
          'rgba(255, 206, 86, 0.6)',
          'rgba(75, 192, 192, 0.6)',
          'rgba(153, 102, 255, 0.6)',
          'rgba(255, 159, 64, 0.6)'
        ],
        borderColor: [
          'rgba(255, 99, 132, 1)',
          'rgba(54, 162, 235, 1)',
          'rgba(255, 206, 86, 1)',
          'rgba(75, 192, 192, 1)',
          'rgba(153, 102, 255, 1)',
          'rgba(255, 159, 64, 1)'
        ],
        borderWidth: 2
      }
    ]
  };

  // Emotion Distribution Chart
  const emotionData = {
    labels: Object.keys(data.emotionDistribution || {}),
    datasets: [
      {
        label: 'Emotion Count',
        data: Object.values(data.emotionDistribution || {}),
        backgroundColor: [
          'rgba(255, 206, 86, 0.6)',
          'rgba(54, 162, 235, 0.6)',
          'rgba(255, 99, 132, 0.6)',
          'rgba(201, 203, 207, 0.6)',
          'rgba(153, 102, 255, 0.6)',
          'rgba(255, 159, 64, 0.6)'
        ],
        borderColor: [
          'rgba(255, 206, 86, 1)',
          'rgba(54, 162, 235, 1)',
          'rgba(255, 99, 132, 1)',
          'rgba(201, 203, 207, 1)',
          'rgba(153, 102, 255, 1)',
          'rgba(255, 159, 64, 1)'
        ],
        borderWidth: 2
      }
    ]
  };

  // Time Distribution Chart
  const timeData = {
    labels: ['Speech', 'Silence'],
    datasets: [
      {
        label: 'Time (seconds)',
        data: [
          data.timeDistribution?.speech || 0,
          data.timeDistribution?.silence || 0
        ],
        backgroundColor: ['rgba(75, 192, 192, 0.6)', 'rgba(201, 203, 207, 0.6)'],
        borderColor: ['rgba(75, 192, 192, 1)', 'rgba(201, 203, 207, 1)'],
        borderWidth: 2
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom'
      }
    }
  };

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}m ${secs}s`;
  };

  return (
    <div className="analytics">
      <h2>Visual Analytics Dashboard</h2>

      <div className="stats-grid">
        {data.speakerStats && data.speakerStats.length > 0 && (
          <div className="stat-card">
            <h3>Speaker Statistics</h3>
            <table className="stats-table">
              <thead>
                <tr>
                  <th>Speaker</th>
                  <th>Time</th>
                  <th>Words</th>
                  <th>Percentage</th>
                </tr>
              </thead>
              <tbody>
                {data.speakerStats.map((stat, index) => (
                  <tr key={index}>
                    <td>{stat.speaker}</td>
                    <td>{formatDuration(stat.speakingTime)}</td>
                    <td>{stat.wordCount}</td>
                    <td>{stat.percentage.toFixed(1)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="charts-grid">
        {data.speakerStats && data.speakerStats.length > 0 && (
          <div className="chart-card">
            <h3>Speaker Time Distribution</h3>
            <div className="chart-container">
              <Pie data={speakerData} options={chartOptions} />
            </div>
          </div>
        )}

        {data.emotionDistribution && (
          <div className="chart-card">
            <h3>Emotion Distribution</h3>
            <div className="chart-container">
              <Bar data={emotionData} options={chartOptions} />
            </div>
          </div>
        )}

        {data.timeDistribution && (
          <div className="chart-card">
            <h3>Speech vs Silence</h3>
            <div className="chart-container">
              <Pie data={timeData} options={chartOptions} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Analytics;
