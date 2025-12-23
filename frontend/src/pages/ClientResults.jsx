import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axiosClient from '../api/axiosClient';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import ProgressBar from '../components/ui/ProgressBar';
import Button from '../components/ui/Button';

const ClientResults = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [results, setResults] = useState(location.state?.results || null);
  const [cases, setCases] = useState([]);
  const [requestLoading, setRequestLoading] = useState(null);
  const [requestedLawyers, setRequestedLawyers] = useState(new Set());
  const [hoveredLawyer, setHoveredLawyer] = useState(null);
  const [currentCaseId, setCurrentCaseId] = useState(null);

  useEffect(() => {
    if (!results) {
      navigate('/client/submit-case');
      return;
    }
    fetchMyCases();
    // Get the current case ID from the most recent case
    if (location.state?.caseId) {
      setCurrentCaseId(location.state.caseId);
    }
  }, [results, navigate]);

  const fetchMyCases = async () => {
    try {
      console.log('[DEBUG] Fetching user cases...');
      const response = await axiosClient.get('/clients/my-cases');
      console.log('[DEBUG] Cases response:', response.data);
      console.log('[DEBUG] Number of cases found:', response.data.length);
      setCases(response.data);
    } catch (err) {
      console.error('[ERROR] Failed to fetch cases:', err);
      console.error('[ERROR] Error details:', err.response?.data);
    }
  };

  const handleRequestLawyer = async (lawyerId) => {
    console.log('[DEBUG] Request Case clicked for lawyer ID:', lawyerId);
    console.log('[DEBUG] Current case ID:', currentCaseId);
    console.log('[DEBUG] Available cases:', cases);

    let caseToUse = currentCaseId;
    
    // If no current case ID, get the most recent case
    if (!caseToUse && cases.length > 0) {
      caseToUse = cases[0].id;
      setCurrentCaseId(caseToUse);
      console.log('[DEBUG] Using most recent case ID:', caseToUse);
    }

    if (!caseToUse) {
      console.error('[ERROR] No case found to send request');
      alert('No case found. Please submit a case first.');
      return;
    }

    const requestPayload = {
      client_case_id: caseToUse,
      lawyer_id: lawyerId
    };

    console.log('[DEBUG] Sending request with payload:', requestPayload);
    console.log('[DEBUG] Request URL: /clients/requests');

    try {
      setRequestLoading(lawyerId);
      
      const response = await axiosClient.post('/clients/requests', requestPayload);
      
      console.log('[DEBUG] Request successful:', response.status, response.data);
      setRequestedLawyers(prev => new Set([...prev, lawyerId]));
      alert('Request sent successfully!');
      
    } catch (err) {
      console.error('[ERROR] Failed to send request:', err);
      console.error('[ERROR] Response status:', err.response?.status);
      console.error('[ERROR] Response data:', err.response?.data);
      console.error('[ERROR] Request config:', err.config);
      
      if (err.response?.status === 400) {
        const errorDetail = err.response?.data?.detail;
        if (errorDetail?.includes('already exists')) {
          console.log('[DEBUG] Request already exists, marking as sent');
          setRequestedLawyers(prev => new Set([...prev, lawyerId]));
          alert('Request already sent to this lawyer.');
        } else {
          alert(`Request failed: ${errorDetail || 'Bad request'}`);
        }
      } else if (err.response?.status === 422) {
        console.error('[ERROR] Validation error (422):', err.response.data);
        alert(`Validation error: ${err.response?.data?.detail || 'Invalid request data'}`);
      } else if (err.response?.status === 401) {
        alert('Authentication required. Please login again.');
      } else if (err.response?.status === 404) {
        alert('Request endpoint not found. Please contact support.');
      } else {
        const errorMessage = err.response?.data?.detail || err.message || 'Unknown error';
        alert(`Failed to send request: ${errorMessage}`);
      }
    } finally {
      setRequestLoading(null);
    }
  };

  if (!results) {
    return null;
  }

  const getProbabilityColor = (probability) => {
    if (probability >= 0.7) return 'text-green-600';
    if (probability >= 0.5) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getProbabilityBg = (probability) => {
    if (probability >= 0.7) return 'bg-green-100';
    if (probability >= 0.5) return 'bg-yellow-100';
    return 'bg-red-100';
  };

  return (
    <div className="min-h-screen page-background">
      {/* Spectacular AI Hero Section */}
      <div className="premium-gradient relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-900/30 via-blue-900/20 to-purple-900/30"></div>
        <div className="absolute inset-0 bg-gradient-to-bl from-cyan-500/8 via-emerald-500/12 to-blue-500/8"></div>
        
        {/* Dynamic floating elements */}
        <div className="absolute top-16 right-16 w-48 h-48 bg-gradient-to-r from-emerald-400/20 to-blue-400/20 rounded-full blur-3xl animate-float"></div>
        <div className="absolute bottom-16 left-16 w-36 h-36 bg-gradient-to-r from-purple-400/15 to-pink-400/15 rounded-full blur-2xl animate-bounce-subtle"></div>
        <div className="absolute top-1/3 left-1/4 w-64 h-64 bg-gradient-to-r from-cyan-400/10 to-teal-400/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/3 right-1/4 w-72 h-72 bg-gradient-to-r from-indigo-400/8 to-purple-400/8 rounded-full blur-3xl"></div>
        
        <div className="relative z-10 content-container section-spacing text-center">
          <div className="animate-fade-in max-w-6xl mx-auto">
            <div className="mb-10">
              <Button
                variant="secondary"
                onClick={() => navigate('/client/submit-case')}
                className="text-white bg-white/10 backdrop-blur-sm border border-white/20 hover:bg-white/20 px-8 py-4 text-lg"
              >
                <span className="mr-3">←</span>
                Submit Another Case
              </Button>
            </div>

            <div className="w-32 h-32 mx-auto mb-10 luxury-gradient rounded-3xl flex items-center justify-center shadow-2xl animate-glow">
              <span className="text-white font-bold text-6xl">🤖</span>
            </div>
            
            <h1 className="text-6xl md:text-8xl font-bold text-white mb-8 leading-tight">
              AI-Powered <span className="bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-400 bg-clip-text text-transparent">Legal Insight</span>
            </h1>
            <p className="text-2xl text-white/90 max-w-4xl mx-auto leading-relaxed mb-10">
              Your case has been analyzed by our advanced AI engine. Discover predictions, insights, and expert lawyer recommendations.
            </p>
            <div className="flex flex-wrap justify-center gap-6 text-white/80 text-xl">
              <span className="bg-white/10 backdrop-blur-sm px-8 py-4 rounded-full border border-white/20">🎯 Predictions</span>
              <span className="bg-white/10 backdrop-blur-sm px-8 py-4 rounded-full border border-white/20">📊 Analytics</span>
              <span className="bg-white/10 backdrop-blur-sm px-8 py-4 rounded-full border border-white/20">👥 Expert Lawyers</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="content-container py-20">
        <div className="max-w-7xl mx-auto animate-slide-up">

          {/* ML Predictions */}
          <Card variant="luxury" className="p-12 mb-16 bg-gradient-to-br from-emerald-50 via-blue-50 to-purple-50 border-2 border-emerald-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">
              <span className="mr-3">🤖</span>
              AI Predictions
            </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-2xl mx-auto mb-6 flex items-center justify-center">
              <span className="text-white text-2xl">📋</span>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Case Type</h3>
            <Badge variant="info" size="lg" className="text-lg px-4 py-2">
              {results.predicted_case_type}
            </Badge>
          </div>

          <div className="text-center">
            <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-emerald-500 rounded-2xl mx-auto mb-6 flex items-center justify-center">
              <span className="text-white text-2xl">⚖️</span>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Win Probability</h3>
            <div className="max-w-xs mx-auto">
              <ProgressBar 
                percentage={(results.predicted_win_probability * 100).toFixed(1)} 
                color={results.predicted_win_probability >= 0.7 ? 'success' : results.predicted_win_probability >= 0.5 ? 'warning' : 'danger'}
                size="lg"
              />
            </div>
          </div>

          <div className="text-center">
            <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl mx-auto mb-6 flex items-center justify-center">
              <span className="text-white text-2xl">⏰</span>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Expected Duration</h3>
            <p className="text-3xl font-bold text-purple-600">
              {results.predicted_duration_months}
              <span className="text-lg text-gray-500 ml-1">months</span>
            </p>
          </div>
        </div>
      </Card>

      {/* Legal Override Transparency Section */}
      {results.override_applied && (
        <Card className="p-8 mb-8 border-l-4 border-red-500 bg-red-50">
          <h2 className="text-2xl font-bold text-red-800 mb-6 text-center">
            <span className="mr-3">⚖️</span>
            Legal Classification Override Applied
          </h2>
          
          <div className="max-w-4xl mx-auto">
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="text-center">
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">ML Prediction</h3>
                  <Badge variant="gray" size="lg" className="text-lg px-4 py-2">
                    {results.ml_predicted_type}
                  </Badge>
                  <p className="text-sm text-gray-600 mt-2">Original AI Classification</p>
                </div>
                
                <div className="text-center">
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Final Classification</h3>
                  <Badge variant="danger" size="lg" className="text-lg px-4 py-2">
                    {results.predicted_case_type}
                  </Badge>
                  <p className="text-sm text-gray-600 mt-2">Legal Rule Override</p>
                </div>
              </div>
              
              <div className="text-center mb-6">
                <div className="flex items-center justify-center space-x-4">
                  <span className="text-gray-400 text-2xl">{results.ml_predicted_type}</span>
                  <span className="text-red-500 text-2xl">→</span>
                  <span className="text-red-600 text-2xl font-bold">{results.predicted_case_type}</span>
                </div>
              </div>
              
              <div className="border-t border-gray-200 pt-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Legal Justification</h3>
                <p className="text-gray-700 mb-4 italic">"{results.legal_justification}"</p>
                
                {results.decision_reason && results.decision_reason.length > 0 && (
                  <div className="mt-4">
                    <h4 className="text-md font-semibold text-gray-800 mb-3">Specific Legal Reasons:</h4>
                    <ul className="space-y-2">
                      {results.decision_reason.map((reason, index) => (
                        <li key={index} className="flex items-start">
                          <span className="text-red-500 mr-3 mt-1 flex-shrink-0">•</span>
                          <span className="text-gray-700">{reason}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                
                <div className="mt-6 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                  <p className="text-sm text-yellow-800">
                    <strong>Note:</strong> This classification ensures legal accuracy over statistical prediction. 
                    The system prioritizes correct legal categorization to ensure you receive appropriate legal guidance.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Classification Explanation */}
      {results.classification_reason && (
        <Card className="p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
            <span className="mr-3">🧠</span>
            Why this case is classified as {results.predicted_case_type}
          </h2>
          
          <div className="max-w-4xl mx-auto">
            {/* Primary Reasons */}
            {results.classification_reason.primary && results.classification_reason.primary.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                  <span className="mr-2">ℹ️</span>
                  Primary Reasons
                </h3>
                <ul className="space-y-2">
                  {results.classification_reason.primary.map((reason, index) => (
                    <li key={index} className="flex items-start">
                      <span className="text-blue-500 mr-3 mt-1">•</span>
                      <span className="text-gray-700">{reason}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            
            {/* Secondary Hints */}
            {results.classification_reason.secondary && results.classification_reason.secondary.length > 0 && (
              <div className="pt-4 border-t border-gray-200">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                  <span className="mr-2">⚠️</span>
                  This case may also include
                </h3>
                <ul className="space-y-2">
                  {results.classification_reason.secondary.map((hint, index) => (
                    <li key={index} className="flex items-start">
                      <span className="text-orange-500 mr-3 mt-1">•</span>
                      <span className="text-gray-600 text-sm capitalize">{hint}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            
            {/* No explanation available */}
            {(!results.classification_reason.primary || results.classification_reason.primary.length === 0) && 
             (!results.classification_reason.secondary || results.classification_reason.secondary.length === 0) && (
              <div className="text-center py-6">
                <p className="text-gray-500">Classification based on general legal patterns in the case description.</p>
              </div>
            )}
          </div>
          </Card>
        )}

        {/* Recommended Lawyers */}
        {results.recommended_lawyers && results.recommended_lawyers.length > 0 && (
          <Card variant="luxury" className="p-12 mb-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">
              <span className="mr-3">👥</span>
              Recommended Lawyers
            </h2>
            
            {results.recommended_lawyers && results.recommended_lawyers.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {results.recommended_lawyers.map((lawyer, index) => (
              <Card 
                key={lawyer.id} 
                className="p-6 card-hover relative group"
                onMouseEnter={() => setHoveredLawyer(lawyer.id)}
                onMouseLeave={() => setHoveredLawyer(null)}
              >
                <div className="relative">
                  {/* Hover Tooltip */}
                  {hoveredLawyer === lawyer.id && (
                    <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 -translate-y-full z-20 bg-gray-900 text-white text-sm rounded-lg p-3 shadow-lg min-w-64">
                      <div className="space-y-2">
                        <div><strong>Email:</strong> {lawyer.email}</div>
                        <div><strong>Location:</strong> {lawyer.location}</div>
                        <div><strong>Experience:</strong> {lawyer.experience} years</div>
                        <div><strong>Win Rate:</strong> {lawyer.win_rate}%</div>
                        <div><strong>Specialization:</strong> {lawyer.specialization}</div>
                      </div>
                      <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-2 h-2 bg-gray-900 rotate-45"></div>
                    </div>
                  )}

                  {index === 0 && (
                    <div className="absolute -top-2 -right-2 z-10">
                      <Badge variant="success" className="text-xs px-2 py-1">
                        <span className="mr-1">⭐</span>
                        Top Choice
                      </Badge>
                    </div>
                  )}
                  
                  <div className="flex items-start space-x-4">
                    <div className="flex-shrink-0">
                      {lawyer.profile_pic ? (
                        <img
                          className="h-16 w-16 rounded-2xl object-cover shadow-md"
                          src={lawyer.profile_pic}
                          alt={lawyer.name}
                          onError={(e) => {
                            e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(lawyer.name)}&background=4F46E5&color=ffffff`;
                          }}
                        />
                      ) : (
                        <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center shadow-md">
                          <span className="text-white font-bold text-lg">
                            {lawyer.name.split(' ').map(n => n[0]).join('')}
                          </span>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <h3 className="text-xl font-bold text-gray-900 mb-2">
                        {lawyer.name}
                      </h3>
                      
                      <div className="space-y-2 mb-4">
                        <div className="flex items-center text-gray-600">
                          <span className="mr-2">📍</span>
                          <span className="text-sm">{lawyer.location || 'Location not specified'}</span>
                        </div>
                        <div className="flex items-center text-gray-600">
                          <span className="mr-2">📚</span>
                          <span className="text-sm">{lawyer.experience} years experience</span>
                        </div>
                        {lawyer.specialization && (
                          <div className="flex items-center text-gray-600">
                            <span className="mr-2">⚖️</span>
                            <Badge variant="gray" className="text-xs">
                              {lawyer.specialization}
                            </Badge>
                          </div>
                        )}
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div className="text-center p-3 bg-green-50 rounded-xl">
                          <div className="text-2xl font-bold text-green-600">
                            {lawyer.win_rate}%
                          </div>
                          <div className="text-xs text-green-700">Overall Win Rate</div>
                        </div>
                        <div className="text-center p-3 bg-blue-50 rounded-xl">
                          <div className="text-2xl font-bold text-blue-600">
                            {lawyer.total_cases}
                          </div>
                          <div className="text-xs text-blue-700">Total Cases</div>
                        </div>
                      </div>
                      
                      {lawyer.case_type_win_rate && (
                        <div className="mt-3 p-3 bg-primary-50 rounded-xl">
                          <div className="text-center">
                            <div className="text-lg font-bold text-primary-600">
                              {lawyer.case_type_win_rate}%
                            </div>
                            <div className="text-xs text-primary-700">
                              Win Rate in {results.predicted_case_type} Cases
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Request Button */}
                      <div className="mt-4 pt-4 border-t border-gray-200">
                        {requestedLawyers.has(lawyer.id) ? (
                          <Button 
                            variant="success" 
                            className="w-full" 
                            disabled
                          >
                            <span className="mr-2">✅</span>
                            Request Sent
                          </Button>
                        ) : (
                          <Button 
                            variant="primary" 
                            className="w-full"
                            onClick={() => handleRequestLawyer(lawyer.id)}
                            disabled={requestLoading === lawyer.id}
                          >
                            {requestLoading === lawyer.id ? (
                              <>
                                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                                Sending...
                              </>
                            ) : (
                              <>
                                <span className="mr-2">📤</span>
                                Request Case
                              </>
                            )}
                          </Button>
                        )}
                        
                        <Button 
                          variant="ghost" 
                          size="sm"
                          className="w-full mt-2"
                          onClick={() => navigate(`/lawyer/${lawyer.id}/details`)}
                        >
                          View Full Profile
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="w-20 h-20 mx-auto mb-4 bg-gray-100 rounded-2xl flex items-center justify-center">
              <span className="text-gray-400 text-2xl">👨‍💼</span>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Lawyers Found</h3>
            <p className="text-gray-500 mb-4">No lawyers found for your case type and location.</p>
            <p className="text-sm text-gray-400">Try expanding your search criteria or contact support.</p>
          </div>
            )}
          </Card>
        )}

        {/* Case History */}
        <Card className="p-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">
          <span className="mr-3">📊</span>
          Your Case History
        </h2>
        
        {cases.length > 0 ? (
          <div className="space-y-4">
            {cases.slice(0, 5).map((caseItem, index) => (
              <Card key={caseItem.id} className="p-4 hover:shadow-md">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <Badge variant="info" size="sm">
                        Case #{index + 1}
                      </Badge>
                      <Badge variant="gray" size="sm">
                        {caseItem.predicted_case_type}
                      </Badge>
                    </div>
                    <p className="text-gray-700 text-sm mb-2 line-clamp-2">
                      {caseItem.description.length > 100 
                        ? caseItem.description.substring(0, 100) + '...'
                        : caseItem.description
                      }
                    </p>
                    <div className="flex items-center space-x-4 text-xs text-gray-500">
                      <span>📅 {new Date(caseItem.created_at).toLocaleDateString()}</span>
                      <span>⏱️ {caseItem.predicted_duration_months} months</span>
                    </div>
                  </div>
                  <div className="ml-4">
                    {caseItem.predicted_win_probability ? (
                      <div className="text-center">
                        <div className={`text-xl font-bold ${getProbabilityColor(caseItem.predicted_win_probability)}`}>
                          {(caseItem.predicted_win_probability * 100).toFixed(1)}%
                        </div>
                        <div className="text-xs text-gray-500">Win Rate</div>
                      </div>
                    ) : (
                      <div className="text-center">
                        <div className="text-xl font-bold text-gray-400">N/A</div>
                        <div className="text-xs text-gray-500">Win Rate</div>
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            ))}
            {cases.length > 5 && (
              <div className="text-center pt-4">
                <Button variant="ghost">
                  View All {cases.length} Cases
                </Button>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="w-32 h-32 mx-auto mb-6 flex items-center justify-center">
              <img 
                src="/assets/empty-state.png" 
                alt="No case history" 
                className="w-full h-full object-contain opacity-80"
              />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">First Case Submission</h3>
            <p className="text-gray-500 mb-4">No data available yet. Submit a case to get started.</p>
          </div>
          )}
        </Card>

          {/* Action Buttons */}
        <div className="text-center mt-8">
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-4">
          <Button 
            variant="secondary" 
            onClick={() => navigate('/client/my-cases')}
          >
            <span className="mr-2">📋</span>
            View My Cases
          </Button>
          
          <Button 
            variant="primary" 
            onClick={() => {
              const caseType = results?.predicted_case_type;
              const url = caseType 
                ? `/client/lawyers?case_type=${encodeURIComponent(caseType)}`
                : '/client/lawyers';
              navigate(url);
            }}
          >
            <span className="mr-2">👨‍⚖️</span>
            View All Lawyers
          </Button>
        </div>
        
          <p className="text-sm text-gray-500">
            Need more options? Browse our complete directory of lawyers
          </p>
        </div>
        </div>
      </div>
    </div>
  );
};

export default ClientResults;