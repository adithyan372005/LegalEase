import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axiosClient from '../api/axiosClient';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';

const LawyerDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [lawyer, setLawyer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [requestLoading, setRequestLoading] = useState(false);
  const [requestSent, setRequestSent] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewData, setReviewData] = useState({ rating: 5, comment: '' });
  const [reviewLoading, setReviewLoading] = useState(false);
  const [canReview, setCanReview] = useState(false);

  useEffect(() => {
    fetchLawyerDetails();
  }, [id]);

  const fetchLawyerDetails = async () => {
    try {
      setLoading(true);
      const response = await axiosClient.get(`/lawyers/${id}/details`);
      setLawyer(response.data);
      
      // Check if user can review this lawyer (this would be determined by backend logic)
      // For now, we'll show the form if user is a client
      if (user?.role === 'client') {
        setCanReview(true);
      }
    } catch (err) {
      console.error('Failed to fetch lawyer details:', err);
      setError('Failed to load lawyer details. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestCase = async () => {
    // This would require a case ID - for now, we'll get the most recent case
    try {
      setRequestLoading(true);
      const casesResponse = await axiosClient.get('/clients/my-cases');
      const mostRecentCase = casesResponse.data[0];
      
      if (!mostRecentCase) {
        alert('You need to submit a case first before requesting a lawyer.');
        return;
      }

      await axiosClient.post('/clients/requests', {
        client_case_id: mostRecentCase.id,
        lawyer_id: parseInt(id)
      });
      
      setRequestSent(true);
    } catch (err) {
      console.error('Failed to send request:', err);
      if (err.response?.status === 400 && err.response?.data?.detail?.includes('already exists')) {
        setRequestSent(true);
      } else {
        alert('Failed to send request. Please try again.');
      }
    } finally {
      setRequestLoading(false);
    }
  };

  const handleSubmitReview = async () => {
    try {
      setReviewLoading(true);
      
      // Get the most recent case for the review
      const casesResponse = await axiosClient.get('/clients/my-cases');
      const mostRecentCase = casesResponse.data[0];
      
      if (!mostRecentCase) {
        alert('You need to have a case to review a lawyer.');
        return;
      }

      await axiosClient.post('/clients/reviews', {
        lawyer_id: parseInt(id),
        case_id: mostRecentCase.id,
        rating: reviewData.rating,
        comment: reviewData.comment
      });
      
      // Refresh lawyer details to show new review
      fetchLawyerDetails();
      setShowReviewForm(false);
      setReviewData({ rating: 5, comment: '' });
    } catch (err) {
      console.error('Failed to submit review:', err);
      if (err.response?.status === 403) {
        alert('You can only review this lawyer after they accepted your case or the case is completed.');
      } else if (err.response?.status === 400 && err.response?.data?.detail?.includes('already reviewed')) {
        alert('You have already reviewed this lawyer for this case.');
      } else {
        alert('Failed to submit review. Please try again.');
      }
    } finally {
      setReviewLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, i) => (
      <span key={i} className={i < rating ? 'text-yellow-400' : 'text-gray-300'}>
        ★
      </span>
    ));
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto py-8 px-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-primary-200 border-t-primary-500 mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading lawyer details...</p>
        </div>
      </div>
    );
  }

  if (error || !lawyer) {
    return (
      <div className="max-w-7xl mx-auto py-8 px-4">
        <Card className="p-6 border-red-200 bg-red-50">
          <div className="text-center">
            <span className="text-red-500 text-xl mb-4 block">⚠️</span>
            <h3 className="font-medium text-red-800 mb-2">Error Loading Lawyer Details</h3>
            <p className="text-sm text-red-600 mb-4">{error || 'Lawyer not found'}</p>
            <Button variant="secondary" onClick={() => navigate(-1)}>
              Go Back
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Lawyer Header Banner */}
      <div 
        className="relative py-12 px-4 mb-8"
        style={{
          backgroundImage: 'url(/assets/bg-lawyer.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat'
        }}
      >
        {/* Overlay for readability */}
        <div className="absolute inset-0 bg-black bg-opacity-50"></div>
        
        <div className="max-w-7xl mx-auto relative z-10">
          {/* Back Button */}
          <div className="mb-8">
            <Button
              variant="ghost"
              onClick={() => navigate(-1)}
              className="text-white hover:text-gray-200 bg-white/10 backdrop-blur-sm border border-white/20"
            >
              <span className="mr-2">←</span>
              Back
            </Button>
          </div>

          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
              Lawyer Profile
            </h1>
            <p className="text-xl text-white/90">
              Professional legal expertise you can trust
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 animate-fade-in">
      {/* Profile Details */}
      <Card className="p-8 mb-8">
        <div className="flex flex-col md:flex-row items-start md:items-center space-y-6 md:space-y-0 md:space-x-8">
          {/* Profile Picture */}
          <div className="flex-shrink-0">
            {lawyer.profile_pic ? (
              <img
                className="h-32 w-32 rounded-3xl object-cover shadow-lg"
                src={lawyer.profile_pic}
                alt={lawyer.name}
                onError={(e) => {
                  e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(lawyer.name)}&background=4F46E5&color=ffffff&size=128`;
                }}
              />
            ) : (
              <div className="h-32 w-32 rounded-3xl bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-3xl">
                  {lawyer.name.split(' ').map(n => n[0]).join('')}
                </span>
              </div>
            )}
          </div>

          {/* Basic Info */}
          <div className="flex-1">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">{lawyer.name}</h1>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div className="flex items-center text-gray-600">
                <span className="mr-3">📧</span>
                <span>{lawyer.email}</span>
              </div>
              <div className="flex items-center text-gray-600">
                <span className="mr-3">📍</span>
                <span>{lawyer.location || 'Location not specified'}</span>
              </div>
              <div className="flex items-center text-gray-600">
                <span className="mr-3">📚</span>
                <span>{lawyer.experience || 0} years experience</span>
              </div>
              <div className="flex items-center text-gray-600">
                <span className="mr-3">⚖️</span>
                <span>{lawyer.specialization || 'General Practice'}</span>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-green-50 rounded-xl">
                <div className="text-2xl font-bold text-green-600">
                  {(lawyer.win_rate * 100).toFixed(1)}%
                </div>
                <div className="text-sm text-green-700">Win Rate</div>
              </div>
              <div className="text-center p-4 bg-blue-50 rounded-xl">
                <div className="text-2xl font-bold text-blue-600">
                  {lawyer.total_cases}
                </div>
                <div className="text-sm text-blue-700">Total Cases</div>
              </div>
              <div className="text-center p-4 bg-yellow-50 rounded-xl">
                <div className="text-2xl font-bold text-yellow-600">
                  {lawyer.average_rating ? lawyer.average_rating.toFixed(1) : 'N/A'}
                </div>
                <div className="text-sm text-yellow-700">Avg Rating</div>
              </div>
              <div className="text-center p-4 bg-purple-50 rounded-xl">
                <div className="text-2xl font-bold text-purple-600">
                  {lawyer.reviews?.length || 0}
                </div>
                <div className="text-sm text-purple-700">Reviews</div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        {user?.role === 'client' && (
          <div className="mt-8 pt-6 border-t border-gray-200">
            <div className="flex flex-wrap gap-4">
              {requestSent ? (
                <Button variant="success" disabled>
                  <span className="mr-2">✅</span>
                  Request Sent
                </Button>
              ) : (
                <Button 
                  variant="primary" 
                  onClick={handleRequestCase}
                  disabled={requestLoading}
                >
                  {requestLoading ? (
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
              
              {canReview && (
                <Button 
                  variant="secondary" 
                  onClick={() => setShowReviewForm(true)}
                >
                  <span className="mr-2">⭐</span>
                  Leave Review
                </Button>
              )}
            </div>
          </div>
        )}
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Case Type Statistics */}
        <Card className="p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-6">
            <span className="mr-2">📊</span>
            Case Type Win Rates
          </h3>
          
          {lawyer.case_type_win_rate && Object.keys(lawyer.case_type_win_rate).length > 0 ? (
            <div className="space-y-4">
              {Object.entries(lawyer.case_type_win_rate).map(([caseType, winRate]) => (
                <div key={caseType}>
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-medium capitalize">{caseType}</span>
                    <span className="text-sm font-bold">{(winRate * 100).toFixed(1)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-primary-500 h-2 rounded-full" 
                      style={{ width: `${winRate * 100}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">No case type statistics available.</p>
          )}
        </Card>

        {/* Recent Cases */}
        <Card className="p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-6">
            <span className="mr-2">📁</span>
            Recent Cases
          </h3>
          
          {lawyer.recent_cases && lawyer.recent_cases.length > 0 ? (
            <div className="space-y-3">
              {lawyer.recent_cases.map((caseItem, index) => (
                <div key={caseItem.id || index} className="p-3 bg-gray-50 rounded-lg">
                  <div className="flex justify-between items-center">
                    <div>
                      <Badge 
                        variant={caseItem.result === 'win' ? 'success' : 'danger'}
                        size="sm"
                      >
                        {caseItem.case_type}
                      </Badge>
                    </div>
                    <div className="text-right">
                      <div className={`font-medium ${caseItem.result === 'win' ? 'text-green-600' : 'text-red-600'}`}>
                        {caseItem.result === 'win' ? '✅ Won' : '❌ Lost'}
                      </div>
                      <div className="text-xs text-gray-500">
                        {formatDate(caseItem.created_at)}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">No recent cases available.</p>
          )}
        </Card>
      </div>

      {/* Reviews Section */}
      <Card className="p-6 mt-8">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-gray-900">
            <span className="mr-2">⭐</span>
            Client Reviews
          </h3>
          {lawyer.average_rating && (
            <div className="text-right">
              <div className="text-2xl font-bold text-yellow-600">
                {lawyer.average_rating.toFixed(1)} 
                <span className="text-sm text-gray-500 ml-1">/ 5</span>
              </div>
              <div className="flex justify-end">
                {renderStars(Math.round(lawyer.average_rating))}
              </div>
            </div>
          )}
        </div>
        
        {lawyer.reviews && lawyer.reviews.length > 0 ? (
          <div className="space-y-4">
            {lawyer.reviews.map((review, index) => (
              <div key={review.id || index} className="p-4 bg-gray-50 rounded-lg">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <div className="font-medium text-gray-900">{review.client_name}</div>
                    <div className="flex items-center mt-1">
                      {renderStars(review.rating)}
                      <span className="ml-2 text-sm text-gray-600">
                        {formatDate(review.created_at)}
                      </span>
                    </div>
                  </div>
                </div>
                {review.comment && (
                  <p className="text-gray-700 mt-2">{review.comment}</p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500">No reviews yet.</p>
        )}
      </Card>

      {/* Review Form Modal */}
      {showReviewForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Leave a Review for {lawyer.name}
            </h3>
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Rating
              </label>
              <div className="flex space-x-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setReviewData({ ...reviewData, rating: star })}
                    className={`text-2xl ${star <= reviewData.rating ? 'text-yellow-400' : 'text-gray-300'}`}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>
            
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Comment (optional)
              </label>
              <textarea
                value={reviewData.comment}
                onChange={(e) => setReviewData({ ...reviewData, comment: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                rows={4}
                placeholder="Share your experience with this lawyer..."
              />
            </div>
            
            <div className="flex space-x-3 justify-end">
              <Button
                variant="secondary"
                onClick={() => setShowReviewForm(false)}
                disabled={reviewLoading}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={handleSubmitReview}
                disabled={reviewLoading}
              >
                {reviewLoading ? 'Submitting...' : 'Submit Review'}
              </Button>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
};

export default LawyerDetails;