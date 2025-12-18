import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import axiosClient from '../api/axiosClient';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';

const ClientAllLawyers = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const caseType = searchParams.get('case_type');
  
  const [lawyers, setLawyers] = useState([]);
  const [filteredLawyers, setFilteredLawyers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [requestLoading, setRequestLoading] = useState(null);
  const [requestedLawyers, setRequestedLawyers] = useState(new Set());
  const [currentCaseId, setCurrentCaseId] = useState(null);
  
  // Filter states
  const [filters, setFilters] = useState({
    location: '',
    specialization: '',
    minExperience: 0,
    sortBy: 'case_type_win_rate' // case_type_win_rate | experience | total_cases
  });
  
  // Unique values for dropdowns
  const [locations, setLocations] = useState([]);
  const [specializations, setSpecializations] = useState([]);

  useEffect(() => {
    fetchAllLawyers();
    fetchCurrentCase();
  }, [caseType]);

  useEffect(() => {
    applyFilters();
  }, [lawyers, filters]);

  const fetchAllLawyers = async () => {
    try {
      setLoading(true);
      const url = caseType ? `/lawyers/all?case_type=${encodeURIComponent(caseType)}` : '/lawyers/all';
      const response = await axiosClient.get(url);
      
      setLawyers(response.data);
      
      // Extract unique values for filters
      const uniqueLocations = [...new Set(response.data.map(l => l.location).filter(Boolean))];
      const uniqueSpecializations = [...new Set(response.data.map(l => l.specialization).filter(Boolean))];
      
      setLocations(uniqueLocations);
      setSpecializations(uniqueSpecializations);
      
    } catch (err) {
      console.error('Failed to fetch lawyers:', err);
      setError('Failed to load lawyers. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fetchCurrentCase = async () => {
    try {
      const response = await axiosClient.get('/clients/my-cases');
      if (response.data.length > 0) {
        setCurrentCaseId(response.data[0].id);
      }
    } catch (err) {
      console.error('Failed to fetch current case:', err);
    }
  };

  const applyFilters = () => {
    let filtered = [...lawyers];
    
    // Apply location filter
    if (filters.location) {
      filtered = filtered.filter(lawyer => 
        lawyer.location && lawyer.location.toLowerCase().includes(filters.location.toLowerCase())
      );
    }
    
    // Apply specialization filter
    if (filters.specialization) {
      filtered = filtered.filter(lawyer => 
        lawyer.specialization && lawyer.specialization.toLowerCase().includes(filters.specialization.toLowerCase())
      );
    }
    
    // Apply minimum experience filter
    if (filters.minExperience > 0) {
      filtered = filtered.filter(lawyer => lawyer.experience >= filters.minExperience);
    }
    
    // Apply sorting
    filtered.sort((a, b) => {
      switch (filters.sortBy) {
        case 'case_type_win_rate':
          const aRate = a.win_rate_case_type !== null ? a.win_rate_case_type : -1;
          const bRate = b.win_rate_case_type !== null ? b.win_rate_case_type : -1;
          return bRate - aRate;
        case 'experience':
          return (b.experience || 0) - (a.experience || 0);
        case 'total_cases':
          return b.total_cases - a.total_cases;
        default:
          return 0;
      }
    });
    
    setFilteredLawyers(filtered);
  };

  const handleRequestLawyer = async (lawyerId) => {
    if (!currentCaseId) {
      alert('No case found. Please submit a case first.');
      return;
    }

    try {
      setRequestLoading(lawyerId);
      await axiosClient.post('/clients/requests', {
        client_case_id: currentCaseId,
        lawyer_id: lawyerId
      });
      
      setRequestedLawyers(prev => new Set([...prev, lawyerId]));
    } catch (err) {
      console.error('Failed to send request:', err);
      if (err.response?.status === 400 && err.response?.data?.detail?.includes('already exists')) {
        setRequestedLawyers(prev => new Set([...prev, lawyerId]));
      } else {
        alert('Failed to send request. Please try again.');
      }
    } finally {
      setRequestLoading(null);
    }
  };

  const formatWinRate = (rate, casesOfType) => {
    if (rate === null || rate === undefined) {
      return <span className="text-gray-400">N/A</span>;
    }
    const percentage = (rate * 100).toFixed(1);
    return (
      <div>
        <span className="font-semibold text-green-600">{percentage}%</span>
        <div className="text-xs text-gray-500">({casesOfType} cases)</div>
      </div>
    );
  };

  const resetFilters = () => {
    setFilters({
      location: '',
      specialization: '',
      minExperience: 0,
      sortBy: 'case_type_win_rate'
    });
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto py-8 px-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-primary-200 border-t-primary-500 mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading all lawyers...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto py-8 px-4">
        <Card className="p-6 border-red-200 bg-red-50">
          <div className="text-center">
            <span className="text-red-500 text-xl mb-4 block">⚠️</span>
            <h3 className="font-medium text-red-800 mb-2">Error Loading Lawyers</h3>
            <p className="text-sm text-red-600 mb-4">{error}</p>
            <Button variant="secondary" onClick={() => window.location.reload()}>
              Retry
            </Button>
          </div>
        </Card>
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
            <div className="mb-6">
              <Button
                variant="secondary"
                onClick={() => navigate('/client/my-cases')}
                className="px-6 py-3 text-base"
              >
                <span className="mr-2">←</span>
                Back to My Cases
              </Button>
            </div>
            
            <div className="w-24 h-24 mx-auto mb-6 luxury-gradient rounded-3xl flex items-center justify-center shadow-2xl">
              <span className="text-white font-bold text-4xl">👥</span>
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              {caseType ? `Expert ${caseType} Lawyers` : 'Legal Experts Network'}
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              {caseType 
                ? `Connect with top-tier ${caseType.toLowerCase()} specialists who understand your unique legal challenges`
                : 'Discover our exclusive network of elite legal professionals ready to champion your case'
              }
            </p>
          </div>
          
          <div className="text-white/80">
            Showing {filteredLawyers.length} of {lawyers.length} lawyers
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 animate-fade-in">

      {/* Filters */}
      <Card className="p-6 mb-6">
        <div className="flex flex-wrap items-center gap-4 mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Filters & Sorting</h3>
          <Button variant="ghost" size="sm" onClick={resetFilters}>
            Reset All
          </Button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Location Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Location
            </label>
            <select
              value={filters.location}
              onChange={(e) => setFilters({...filters, location: e.target.value})}
              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="">All Locations</option>
              {locations.map(location => (
                <option key={location} value={location}>{location}</option>
              ))}
            </select>
          </div>

          {/* Specialization Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Specialization
            </label>
            <select
              value={filters.specialization}
              onChange={(e) => setFilters({...filters, specialization: e.target.value})}
              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="">All Specializations</option>
              {specializations.map(spec => (
                <option key={spec} value={spec}>{spec}</option>
              ))}
            </select>
          </div>

          {/* Experience Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Min. Experience
            </label>
            <select
              value={filters.minExperience}
              onChange={(e) => setFilters({...filters, minExperience: parseInt(e.target.value)})}
              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
              <option value={0}>Any Experience</option>
              <option value={1}>1+ Years</option>
              <option value={3}>3+ Years</option>
              <option value={5}>5+ Years</option>
              <option value={10}>10+ Years</option>
              <option value={15}>15+ Years</option>
            </select>
          </div>

          {/* Sort By */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Sort By
            </label>
            <select
              value={filters.sortBy}
              onChange={(e) => setFilters({...filters, sortBy: e.target.value})}
              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="case_type_win_rate">
                {caseType ? `${caseType} Win Rate` : 'Case-Type Win Rate'}
              </option>
              <option value="experience">Highest Experience</option>
              <option value="total_cases">Most Cases</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Lawyers Table */}
      <Card className="overflow-hidden">
        {filteredLawyers.length === 0 ? (
          <div className="p-8 text-center">
            <div className="w-32 h-32 mx-auto mb-6 flex items-center justify-center">
              <img 
                src="/assets/empty-state.png" 
                alt="No lawyers found" 
                className="w-full h-full object-contain opacity-80"
              />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Lawyers Found</h3>
            <p className="text-gray-600">No data available yet. Submit a case to get started.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Lawyer
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Specialization
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Experience
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {caseType ? `${caseType} Win Rate` : 'Case-Type Win Rate'}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Location
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredLawyers.map((lawyer) => (
                  <tr key={lawyer.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          {lawyer.profile_pic ? (
                            <img
                              className="h-10 w-10 rounded-full object-cover"
                              src={lawyer.profile_pic}
                              alt={lawyer.name}
                              onError={(e) => {
                                e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(lawyer.name)}&background=4F46E5&color=ffffff&size=40`;
                              }}
                            />
                          ) : (
                            <div className="h-10 w-10 rounded-full bg-primary-500 flex items-center justify-center">
                              <span className="text-white font-medium text-sm">
                                {lawyer.name.split(' ').map(n => n[0]).join('')}
                              </span>
                            </div>
                          )}
                        </div>
                        <div className="ml-4">
                          <button
                            onClick={() => navigate(`/lawyer/${lawyer.id}/details`)}
                            className="text-sm font-medium text-primary-600 hover:text-primary-500 text-left"
                          >
                            {lawyer.name}
                          </button>
                          <div className="text-sm text-gray-500">{lawyer.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Badge variant="secondary" size="sm">
                        {lawyer.specialization || 'General Practice'}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {lawyer.experience || 0} years
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {formatWinRate(lawyer.win_rate_case_type, lawyer.cases_of_type)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      📍 {lawyer.location || 'Not specified'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      {requestedLawyers.has(lawyer.id) ? (
                        <Badge variant="success" size="sm">
                          ✅ Request Sent
                        </Badge>
                      ) : (
                        <Button
                          size="sm"
                          onClick={() => handleRequestLawyer(lawyer.id)}
                          disabled={requestLoading === lawyer.id}
                        >
                          {requestLoading === lawyer.id ? (
                            <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                          ) : (
                            <>
                              <span className="mr-1">📤</span>
                              Request
                            </>
                          )}
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      </div>
    </div>
  );
};

export default ClientAllLawyers;