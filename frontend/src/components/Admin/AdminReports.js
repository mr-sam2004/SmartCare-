import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../../utils/api';
import '../Patient/PatientModules.css';

const AdminReports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/admin/reports`);
      setReports(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching reports:', error);
      setLoading(false);
    }
  };

  if (loading) return <div>Loading...</div>;

  const handleDownload = async (reportId, reportName) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/admin/reports/${reportId}/download`, {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', reportName || 'report');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      alert('Error downloading report');
    }
  };

  return (
    <div className="module-container">
      <h1 className="page-title">Medical Reports</h1>

      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Report ID</th>
              <th>Patient ID</th>
              <th>Report Name</th>
              <th>Category</th>
              <th>Uploaded Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {reports.map(report => (
              <tr key={report.reportId}>
                <td>{report.reportId}</td>
                <td>{report.patientId}</td>
                <td>{report.reportName}</td>
                <td>{report.category || 'N/A'}</td>
                <td>{new Date(report.uploadedAt).toLocaleDateString()}</td>
                <td>
                  <button
                    className="btn-outline"
                    onClick={() => handleDownload(report.reportId, report.reportName)}
                  >
                    Download
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminReports;

