import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosClient from '../api/axiosClient';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';

const ClientMyCases = () => {
  const navigate = useNavigate();
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteLoading, setDeleteLoading] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(null);
  const [requests, setRequests] = useState([]);

  useEffect(() => {
    fetchMyCases();
    fetchRequests();
  }, []);

  const fetchMyCases = async () => {
    try {
      setLoading(true);
      setError('');
      console.log('[DEBUG] Fetching user cases...');
      
      const response = await axiosClient.get('/clients/my-cases');
      
      console.log('[DEBUG] Cases response:', response.data);
      console.log('[DEBUG] Number of cases found:', response.data.length);
      
      setCases(response.data);
    } catch (err) {
      console.error('[ERROR] Failed to fetch cases:', err);
      console.error('[ERROR] Error details:', err.response?.data);
      setError('Failed to load your cases. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Unknown date';
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch {
      return 'Invalid date';
    }
  };

  const fetchRequests = async () => {
    try {
      const response = await axiosClient.get('/clients/requests');
      setRequests(response.data);
    } catch (err) {
      console.error('[ERROR] Failed to fetch requests:', err);
    }
  };

  const handleDeleteCase = async (caseId) => {
    try {
      setDeleteLoading(caseId);
      await axiosClient.delete(`/clients/cases/${caseId}`);
      
      // Remove case from UI
      setCases(cases.filter(c => c.id !== caseId));
      setShowDeleteModal(null);
    } catch (err) {
      console.error('[ERROR] Failed to delete case:', err);
      setError('Failed to delete case. Please try again.');
    } finally {
      setDeleteLoading(null);
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'submitted': return 'primary';
      case 'pending': return 'warning';
      case 'accepted': return 'success';
      case 'declined': return 'danger';
      case 'completed': return 'info';
      default: return 'gray';
    }
  };

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case 'submitted': return '📝';
      case 'pending': return '⏳';
      case 'accepted': return '✅';
      case 'declined': return '❌';
      case 'completed': return '🎉';
      default: return '❓';
    }
  };

  const getAssignedLawyer = (caseId) => {
    const request = requests.find(r => r.client_case_id === caseId && r.status === 'accepted');
    return request ? request.lawyer_name : null;
  };

  const getCaseTypeColor = (caseType) => {
    switch (caseType?.toLowerCase()) {
      case 'civil': return 'info';
      case 'criminal': return 'danger';
      case 'family': return 'warning';
      case 'corporate': return 'success';
      case 'unknown': return 'gray';
      default: return 'primary';
    }
  };

  const getCaseTypeIcon = (caseType) => {
    switch (caseType?.toLowerCase()) {
      case 'civil': return '🏛️';
      case 'criminal': return '🚔';
      case 'family': return '👨‍👩‍👧‍👦';
      case 'corporate': return '🏢';
      case 'unknown': return '❓';
      default: return '⚖️';
    }
  };

  const getWinProbabilityColor = (probability) => {
    if (probability >= 0.7) return 'text-green-600';
    if (probability >= 0.5) return 'text-yellow-600';
    if (probability > 0) return 'text-red-600';
    return 'text-gray-400';
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto py-8 px-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-primary-200 border-t-primary-500 mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading your cases...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen legal-ai-background">
      {/* Simple Dashboard Header */}
      <div className="relative z-10 border-b border-gray-200/50 bg-white/95 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">My Legal Cases</h1>
              <p className="text-lg text-gray-600">Track your cases, review AI insights, and manage your legal matters</p>
            </div>
            <div className="flex items-center gap-4">
              <Button 
                onClick={() => navigate('/client/submit-case')}
                variant="primary"
                className="px-6 py-3"
              >
                <span className="mr-2">+</span>
                New Case
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Dashboard Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 py-8">
        
        {/* Dashboard Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="p-6 bg-white border border-gray-200">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mr-4">
                <span className="text-2xl">📊</span>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{cases.length}</p>
                <p className="text-sm text-gray-600">Total Cases</p>
              </div>
            </div>
          </Card>
          <Card className="p-6 bg-white border border-gray-200">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center mr-4">
                <span className="text-2xl">⏳</span>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{cases.filter(c => ['submitted', 'pending', 'accepted'].includes(c.status?.toLowerCase())).length}</p>
                <p className="text-sm text-gray-600">Ongoing Cases</p>
              </div>
            </div>
          </Card>
          <Card className="p-6 bg-white border border-gray-200">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mr-4">
                <span className="text-2xl">✅</span>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{cases.filter(c => ['completed'].includes(c.status?.toLowerCase())).length}</p>
                <p className="text-sm text-gray-600">Completed Cases</p>
              </div>
            </div>
          </Card>
        </div>

      {/* Error Message */}
      {error && (
        <Card className="p-6 mb-8 border-red-200 bg-red-50">
          <div className="flex items-center">
            <span className="text-red-500 mr-3 text-xl">⚠️</span>
            <div>
              <h4 className="font-medium text-red-800">Error Loading Cases</h4>
              <p className="text-sm text-red-600">{error}</p>
            </div>
          </div>
          <div className="mt-4">
            <Button 
              variant="secondary" 
              onClick={fetchMyCases}
              size="sm"
            >
              Try Again
            </Button>
          </div>
        </Card>
      )}

        {/* Cases List */}
        {!error && cases.length > 0 && (
          <>
            {/* Ongoing Cases Section */}
            {cases.filter(c => ['submitted', 'pending', 'accepted'].includes(c.status?.toLowerCase())).length > 0 && (
              <div className="mb-12">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center">
                    <h2 className="text-2xl font-bold text-gray-900">Ongoing Cases</h2>
                    <div className="ml-3 bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                      {cases.filter(c => ['submitted', 'pending', 'accepted'].includes(c.status?.toLowerCase())).length}
                    </div>
                  </div>
                  <Button variant="ghost" onClick={fetchMyCases} size="sm">
                    <span className="mr-2">🔄</span>
                    Refresh
                  </Button>
                </div>
                <div className="grid gap-4">
                  {cases.filter(c => ['submitted', 'pending', 'accepted'].includes(c.status?.toLowerCase())).map((caseItem, index) => (
                    <Card key={caseItem.id || index} className="p-6 bg-white border border-gray-200 hover:border-gray-300 hover:shadow-md transition-all duration-200">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        {/* Case Header */}
                        <div className="flex items-center space-x-3 mb-3 flex-wrap">
                          <Badge variant="info" size="sm">
                            Case #{caseItem.id || index + 1}
                          </Badge>
                          <Badge 
                            variant={getCaseTypeColor(caseItem.predicted_case_type)} 
                            size="sm"
                            className="flex items-center"
                          >
                            <span className="mr-1">
                              {getCaseTypeIcon(caseItem.predicted_case_type)}
                            </span>
                            {caseItem.predicted_case_type || 'Unknown'}
                          </Badge>
                          <Badge 
                            variant={getStatusColor(caseItem.status)} 
                            size="sm"
                            className="flex items-center"
                          >
                            <span className="mr-1">
                              {getStatusIcon(caseItem.status)}
                            </span>
                            {caseItem.status || 'submitted'}
                          </Badge>
                          <span className="text-sm text-gray-500">
                            📅 {formatDate(caseItem.created_at)}
                          </span>
                        </div>

                        {/* Assigned Lawyer (if any) */}
                        {getAssignedLawyer(caseItem.id) && (
                          <div className="mb-3 p-3 bg-green-50 rounded-lg border border-green-200">
                            <div className="flex items-center">
                              <span className="text-green-600 mr-2">👨‍⚖️</span>
                              <span className="text-sm font-medium text-green-800">
                                Assigned to: {getAssignedLawyer(caseItem.id)}
                              </span>
                            </div>
                          </div>
                        )}

                        {/* Case Description */}
                        <div className="mb-4">
                          <h3 className="font-medium text-gray-900 mb-2">Case Description</h3>
                          <p className="text-gray-700 text-sm leading-relaxed">
                            {caseItem.description || 'No description available'}
                          </p>
                        </div>

                        {/* Case Metrics */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div className="text-center p-3 bg-gray-50 rounded-lg">
                            <div className="text-lg font-semibold text-gray-900">
                              {caseItem.predicted_case_type || 'Unknown'}
                            </div>
                            <div className="text-xs text-gray-500">Predicted Type</div>
                          </div>

                          <div className="text-center p-3 bg-gray-50 rounded-lg">
                            <div className={`text-lg font-semibold ${getWinProbabilityColor(caseItem.predicted_win_probability)}`}>
                              {caseItem.predicted_win_probability !== null && caseItem.predicted_win_probability !== undefined
                                ? `${(caseItem.predicted_win_probability * 100).toFixed(1)}%`
                                : 'N/A'}
                            </div>
                            <div className="text-xs text-gray-500">Win Probability</div>
                          </div>

                          <div className="text-center p-3 bg-gray-50 rounded-lg">
                            <div className="text-lg font-semibold text-purple-600">
                              {caseItem.predicted_duration_months || 0}
                              <span className="text-sm text-gray-500 ml-1">months</span>
                            </div>
                            <div className="text-xs text-gray-500">Est. Duration</div>
                          </div>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex flex-col space-y-2">
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => setShowDeleteModal(caseItem.id)}
                          disabled={deleteLoading === caseItem.id}
                          className="flex items-center"
                        >
                          {deleteLoading === caseItem.id ? (
                            <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                          ) : (
                            <span className="mr-1">🗑️</span>
                          )}
                          Delete
                        </Button>
                      </div>
                    </div>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* Delete Confirmation Modal */}
            {showDeleteModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                  <div className="bg-white rounded-lg p-6 max-w-md w-mx-4">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                      Confirm Delete
                    </h3>
                    <p className="text-gray-600 mb-6">
                      Are you sure you want to delete this case? This action cannot be undone.
                    </p>
                    <div className="flex space-x-3 justify-end">
                      <Button
                        variant="secondary"
                        onClick={() => setShowDeleteModal(null)}
                        disabled={deleteLoading === showDeleteModal}
                      >
                        Cancel
                      </Button>
                      <Button
                        variant="danger"
                        onClick={() => handleDeleteCase(showDeleteModal)}
                        disabled={deleteLoading === showDeleteModal}
                      >
                        {deleteLoading === showDeleteModal ? 'Deleting...' : 'Delete'}
                      </Button>
                    </div>
                  </div>
                </div>
              )}
          </>
        )}
        
        {/* No Cases State */}
        {!error && cases.length === 0 && (
          <div className="text-center py-12">
            <div className="w-24 h-24 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
              <span className="text-3xl">📁</span>
            </div>
            <h3 className="text-xl font-medium text-gray-900 mb-4">No Cases Found</h3>
            <p className="text-gray-500 mb-6 max-w-md mx-auto">
              You haven't submitted any cases yet. Get started by submitting your first case.
            </p>
            <Button 
              variant="primary"
              onClick={() => navigate('/client/submit-case')}
            >
              <span className="mr-2">📝</span>
              Submit Your First Case
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ClientMyCases;