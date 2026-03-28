import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaUpload, FaDownload, FaTimes } from 'react-icons/fa';
import LoadingSpinner from '../LoadingSpinner';
import { API_BASE_URL } from '../../utils/api';
import './PatientModules.css';

const PatientReports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);
  const [uploadData, setUploadData] = useState({
    file: null,
    reportName: '',
    category: ''
  });

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/patient/reports`);
      setReports(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching reports:', error);
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    setUploadData({ ...uploadData, file: e.target.files[0] });
  };

  const handleUpload = async () => {
    if (!uploadData.file || !uploadData.reportName || !uploadData.category) {
      alert('Please fill all fields');
      return;
    }

    const formData = new FormData();
    formData.append('file', uploadData.file);
    formData.append('reportName', uploadData.reportName);
    formData.append('category', uploadData.category);

    try {
      await axios.post(`${API_BASE_URL}/patient/reports/upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setShowUpload(false);
      setUploadData({ file: null, reportName: '', category: '' });
      fetchReports();
      alert('Report uploaded successfully');
    } catch (error) {
      alert('Error uploading report');
    }
  };

  const handleDownload = async (reportId, reportName) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/patient/reports/${reportId}/download`, {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', reportName);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      alert('Error downloading report');
    }
  };

  if (loading) return <LoadingSpinner message="Loading reports..." />;

  return (
    <div className="module-container">
      <div className="module-header">
        <h1 className="page-title">Medical Reports</h1>
        <button className="btn-primary" onClick={() => setShowUpload(!showUpload)}>
          {showUpload ? (
            <>
              <FaTimes style={{ marginRight: '8px' }} />
              Cancel
            </>
          ) : (
            <>
              <FaUpload style={{ marginRight: '8px' }} />
              Upload Report
            </>
          )}
        </button>
      </div>

      {showUpload && (
        <div className="form-container" style={{ marginBottom: '24px' }}>
          <h2>Upload New Report</h2>
          <div className="form-group">
            <label>Report Name</label>
            <input
              type="text"
              value={uploadData.reportName}
              onChange={(e) => setUploadData({ ...uploadData, reportName: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Category</label>
            <select
              value={uploadData.category}
              onChange={(e) => setUploadData({ ...uploadData, category: e.target.value })}
            >
              <option value="">Select Category</option>
              <option value="Blood Test">Blood Test</option>
              <option value="X-Ray">X-Ray</option>
              <option value="MRI">MRI</option>
              <option value="CT Scan">CT Scan</option>
              <option value="Ultrasound">Ultrasound</option>
              <option value="Other Diagnosis Reports">Other Diagnosis Reports</option>
              <option value="Surgical Reports">Surgical Reports</option>
              <option value="Admission Details">Admission Details</option>
              <option value="Discharge Summary">Discharge Summary</option>
            </select>
          </div>
          <div className="form-group">
            <label>File (PDF, JPG, PNG)</label>
            <input type="file" onChange={handleFileChange} accept=".pdf,.jpg,.jpeg,.png" />
          </div>
          <button className="btn-primary" onClick={handleUpload}>Upload</button>
        </div>
      )}

      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Report Name</th>
              <th>Category</th>
              <th>Uploaded Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {reports.length === 0 ? (
              <tr>
                <td colSpan="4" style={{ textAlign: 'center', padding: '40px' }}>
                  No reports found. Upload your first report above.
                </td>
              </tr>
            ) : (
              reports.map(report => (
                <tr key={report.reportId}>
                  <td>{report.reportName}</td>
                  <td>{report.category}</td>
                  <td>{new Date(report.uploadedAt).toLocaleDateString()}</td>
                  <td>
                    <button
                      className="btn-outline"
                      onClick={() => handleDownload(report.reportId, report.reportName)}
                    >
                      <FaDownload style={{ marginRight: '8px' }} />
                      Download
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PatientReports;

