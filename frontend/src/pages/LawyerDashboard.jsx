import React, { useState, useEffect } from 'react';
import axiosClient from '../api/axiosClient';
import Card from '../components/ui/Card';
import StatCard from '../components/ui/StatCard';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';

const LawyerDashboard = () => {
  const [stats, setStats] = useState(null);
  const [profileData, setProfileData] = useState({
    name: '',
    experience: '',
    location: '',
    profile_pic: '',
    specialization: ''
  });
  const [loading, setLoading] = useState(true);
  const [updateLoading, setUpdateLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [requests, setRequests] = useState([]);
  const [requestLoading, setRequestLoading] = useState(null);

  useEffect(() => {
    fetchStats();
    fetchRequests();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await axiosClient.get('/lawyers/stats');
      setStats(response.data);
    } catch (err) {
      setError('Failed to fetch stats');
    } finally {
      setLoading(false);
    }
  };

  const fetchRequests = async () => {
    try {
      const response = await axiosClient.get('/lawyers/requests');
      setRequests(response.data);
    } catch (err) {
      console.error('Failed to fetch requests:', err);
    }
  };

  const handleRequestAction = async (requestId, action) => {
    try {
      setRequestLoading(requestId);
      await axiosClient.post(`/lawyers/requests/${requestId}/${action}`);
      
      // Remove the request from the list
      setRequests(requests.filter(req => req.id !== requestId));
      
      // Refresh stats as accepting a case might change them
      fetchStats();
    } catch (err) {
      console.error(`Failed to ${action} request:`, err);
      setError(`Failed to ${action} request. Please try again.`);
    } finally {
      setRequestLoading(null);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setUpdateLoading(true);
    setSuccess('');
    setError('');

    try {
      const updateData = {
        ...profileData,
        experience: profileData.experience ? parseInt(profileData.experience) : null
      };
      
      await axiosClient.put('/lawyers/profile', updateData);
      setSuccess('Profile updated successfully!');
      fetchStats();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to update profile');
    } finally {
      setUpdateLoading(false);
    }
  };

  const handleChange = (e) => {
    setProfileData({
      ...profileData,
      [e.target.name]: e.target.value
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center animate-fade-in">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-primary-200 border-t-primary-500 mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen legal-ai-background">
      {/* Main Content */}
      <div className="relative z-10 content-container py-16">
        <div className="max-w-7xl mx-auto">
          {/* Header Card */}
          <div className="card-luxury p-10 mb-12 text-center animate-fade-in">
            <div className="w-24 h-24 mx-auto mb-6 luxury-gradient rounded-3xl flex items-center justify-center shadow-2xl">
              <span className="text-white font-bold text-4xl">⚖️</span>
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Legal Excellence Dashboard
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              Your command center for managing cases, tracking performance, and building your legal legacy
            </p>
          </div>
          
          {/* Stats Section */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-16">
        <StatCard
          title="Total Cases"
          value={stats?.total_cases || 0}
          icon="📋"
          color="primary"
          subtitle="All time"
        />
        
        <StatCard
          title="Cases Won"
          value={stats?.wins || 0}
          icon="🏆"
          color="success"
          subtitle="Victories"
        />
        
        <StatCard
          title="Cases Lost"
          value={(stats?.total_cases || 0) - (stats?.wins || 0)}
          icon="📉"
          color="danger"
          subtitle="Learning opportunities"
        />
        
        <StatCard
          title="Win Rate"
          value={stats ? `${(stats.win_rate * 100).toFixed(1)}%` : '0%'}
          icon="📊"
          color="secondary"
          subtitle="Success percentage"
        />
      </div>

          {/* Pending Requests Panel */}
          {requests.length > 0 && (
            <Card variant="luxury" className="p-10 mb-12 hover:shadow-3xl">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-3xl font-bold text-gray-900">
                  <span className="mr-4 text-3xl">📬</span>
                  Pending Case Requests
                  <span className="ml-4 bg-gradient-to-r from-red-500 to-pink-500 text-white text-lg font-semibold px-4 py-2 rounded-full shadow-lg">
                    {requests.length}
                  </span>
                </h2>
            <Button variant="ghost" onClick={fetchRequests} size="sm">
              <span className="mr-2">🔄</span>
              Refresh
            </Button>
          </div>
          
          <div className="space-y-4">
            {requests.map((request) => (
              <Card key={request.id} className="p-4 border-l-4 border-l-primary-500">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="font-semibold text-gray-900">
                        {request.client_name}
                      </h3>
                      <span className="text-sm text-gray-500">
                        📅 {formatDate(request.created_at)}
                      </span>
                    </div>
                    <p className="text-gray-700 text-sm mb-3">
                      {request.case_description}
                    </p>
                    <div className="text-xs text-gray-500">
                      Case ID: #{request.client_case_id}
                    </div>
                  </div>
                  
                  <div className="flex space-x-2 ml-4">
                    <Button
                      variant="success"
                      size="sm"
                      onClick={() => handleRequestAction(request.id, 'accept')}
                      disabled={requestLoading === request.id}
                    >
                      {requestLoading === request.id ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                      ) : (
                        <>
                          <span className="mr-1">✅</span>
                          Accept
                        </>
                      )}
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => handleRequestAction(request.id, 'decline')}
                      disabled={requestLoading === request.id}
                    >
                      {requestLoading === request.id ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                      ) : (
                        <>
                          <span className="mr-1">❌</span>
                          Decline
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </Card>
      )}

      {/* Case Type Stats */}
      {stats?.case_type_stats && Object.keys(stats.case_type_stats).length > 0 && (
        <Card className="p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">
            <span className="mr-3">📈</span>
            Performance by Case Type
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {Object.entries(stats.case_type_stats).map(([caseType, caseStats]) => {
              const total = caseStats.wins + caseStats.losses;
              const winRate = total > 0 ? (caseStats.wins / total * 100).toFixed(1) : 0;
              
              const getCaseTypeIcon = (type) => {
                switch (type.toLowerCase()) {
                  case 'civil': return '🏛️';
                  case 'criminal': return '🚔';
                  case 'family': return '👨‍👩‍👧‍👦';
                  case 'corporate': return '🏢';
                  default: return '⚖️';
                }
              };
              
              return (
                <Card key={caseType} className="p-6 text-center card-hover">
                  <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-primary-100 to-secondary-100 rounded-2xl flex items-center justify-center">
                    <span className="text-2xl">{getCaseTypeIcon(caseType)}</span>
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-4">{caseType}</h3>
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">{caseStats.wins}</div>
                      <div className="text-xs text-gray-500">Wins</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-red-600">{caseStats.losses}</div>
                      <div className="text-xs text-gray-500">Losses</div>
                    </div>
                  </div>
                  <div className="pt-4 border-t border-gray-100">
                    <div className={`text-xl font-bold ${winRate >= 70 ? 'text-green-600' : winRate >= 50 ? 'text-yellow-600' : 'text-red-600'}`}>
                      {winRate}%
                    </div>
                    <div className="text-xs text-gray-500">Win Rate</div>
                  </div>
                </Card>
              );
            })}
          </div>
        </Card>
      )}

      {/* Profile Update Section */}
      <Card className="p-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">
          <span className="mr-3">👤</span>
          Update Profile
        </h2>
        
        {success && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 text-green-700 rounded-xl animate-slide-up">
            <div className="flex items-center">
              <span className="text-green-500 mr-3 text-xl">✅</span>
              <div>
                <h4 className="font-medium">Success!</h4>
                <p className="text-sm">{success}</p>
              </div>
            </div>
          </div>
        )}
        
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl animate-slide-up">
            <div className="flex items-center">
              <span className="text-red-500 mr-3 text-xl">⚠️</span>
              <div>
                <h4 className="font-medium">Error</h4>
                <p className="text-sm">{error}</p>
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleProfileUpdate} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input
              label="Full Name"
              type="text"
              name="name"
              value={profileData.name}
              onChange={handleChange}
              icon="👤"
              placeholder="Enter your full name"
            />

            <Input
              label="Years of Experience"
              type="number"
              name="experience"
              value={profileData.experience}
              onChange={handleChange}
              icon="📅"
              placeholder="Years of practice"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input
              label="Location"
              type="text"
              name="location"
              value={profileData.location}
              onChange={handleChange}
              icon="📍"
              placeholder="City, State/Country"
            />

            <Input
              label="Specialization"
              type="text"
              name="specialization"
              value={profileData.specialization}
              onChange={handleChange}
              icon="⚖️"
              placeholder="e.g., Criminal Law, Corporate Law"
            />
          </div>

          <Input
            label="Profile Picture URL"
            type="url"
            name="profile_pic"
            value={profileData.profile_pic}
            onChange={handleChange}
            icon="📸"
            placeholder="https://example.com/profile.jpg"
          />

          <div className="pt-6">
            <Button
              type="submit"
              loading={updateLoading}
              className="w-full py-4 text-lg"
              size="lg"
            >
              {updateLoading ? 'Updating Profile...' : (
                <>
                  <span className="mr-2">💾</span>
                  Update Profile
                </>
              )}
            </Button>
          </div>
        </form>
      </Card>
        </div>
      </div>
    </div>
  );
};

export default LawyerDashboard;