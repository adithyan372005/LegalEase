import React, { useState, useEffect } from 'react';
import axiosClient from '../api/axiosClient';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';

const AdminUploadVerdict = () => {
  const [formData, setFormData] = useState({
    case_title: '',
    lawyer1_id: '',
    lawyer2_id: '',
    winner_id: '',
    location: '',
    case_type: 'Civil'
  });
  const [lawyers, setLawyers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [verdicts, setVerdicts] = useState([]);

  useEffect(() => {
    fetchLawyers();
    fetchVerdicts();
  }, []);

  const fetchLawyers = async () => {
    try {
      const response = await axiosClient.get('/admin/lawyers');
      setLawyers(response.data);
    } catch (err) {
      setError('Failed to fetch lawyers');
    }
  };

  const fetchVerdicts = async () => {
    try {
      const response = await axiosClient.get('/admin/verdicts');
      setVerdicts(response.data);
    } catch (err) {
      console.error('Failed to fetch verdicts');
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    if (formData.lawyer1_id === formData.lawyer2_id) {
      setError('Please select two different lawyers');
      setLoading(false);
      return;
    }

    if (formData.winner_id !== formData.lawyer1_id && formData.winner_id !== formData.lawyer2_id) {
      setError('Winner must be one of the selected lawyers');
      setLoading(false);
      return;
    }

    try {
      const submitData = {
        ...formData,
        lawyer1_id: parseInt(formData.lawyer1_id),
        lawyer2_id: parseInt(formData.lawyer2_id),
        winner_id: parseInt(formData.winner_id)
      };

      await axiosClient.post('/admin/upload-verdict', submitData);
      setSuccess('Verdict uploaded successfully!');
      setFormData({
        case_title: '',
        lawyer1_id: '',
        lawyer2_id: '',
        winner_id: '',
        location: '',
        case_type: 'Civil'
      });
      fetchVerdicts();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to upload verdict');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto py-8 px-4 animate-fade-in">
      <div className="text-center mb-12">
        <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-2xl flex items-center justify-center">
          <span className="text-white font-bold text-2xl">⚖️</span>
        </div>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-primary-600 to-secondary-600 bg-clip-text text-transparent mb-4">
          Upload Verdict
        </h1>
        <p className="text-lg text-gray-600">
          Record case verdicts to improve AI predictions and track lawyer performance
        </p>
      </div>

      <Card className="p-8 mb-8">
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

        <form onSubmit={handleSubmit} className="space-y-8">
          <Input
            label="Case Title"
            type="text"
            name="case_title"
            required
            icon="📝"
            placeholder="Enter a descriptive case title"
            value={formData.case_title}
            onChange={handleChange}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <span className="mr-2">👤</span>
                Lawyer 1 (Plaintiff/Petitioner)
              </label>
              <select
                name="lawyer1_id"
                required
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-primary-200 focus:border-primary-500 focus:bg-white transition-all duration-300"
                value={formData.lawyer1_id}
                onChange={handleChange}
              >
                <option value="">Select Lawyer 1</option>
                {lawyers.map(lawyer => (
                  <option key={lawyer.id} value={lawyer.id}>
                    {lawyer.name} - {lawyer.specialization || 'General Practice'}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <span className="mr-2">👤</span>
                Lawyer 2 (Defendant/Respondent)
              </label>
              <select
                name="lawyer2_id"
                required
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-primary-200 focus:border-primary-500 focus:bg-white transition-all duration-300"
                value={formData.lawyer2_id}
                onChange={handleChange}
              >
                <option value="">Select Lawyer 2</option>
                {lawyers.map(lawyer => (
                  <option key={lawyer.id} value={lawyer.id}>
                    {lawyer.name} - {lawyer.specialization || 'General Practice'}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {(formData.lawyer1_id || formData.lawyer2_id) && (
            <div className="animate-slide-up">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <span className="mr-2">🏆</span>
                Case Winner
              </label>
              <select
                name="winner_id"
                required
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-primary-200 focus:border-primary-500 focus:bg-white transition-all duration-300"
                value={formData.winner_id}
                onChange={handleChange}
              >
                <option value="">Select the winning lawyer</option>
                {formData.lawyer1_id && (
                  <option value={formData.lawyer1_id}>
                    🥇 {lawyers.find(l => l.id.toString() === formData.lawyer1_id)?.name} (Lawyer 1)
                  </option>
                )}
                {formData.lawyer2_id && (
                  <option value={formData.lawyer2_id}>
                    🥇 {lawyers.find(l => l.id.toString() === formData.lawyer2_id)?.name} (Lawyer 2)
                  </option>
                )}
              </select>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <span className="mr-2">🏛️</span>
                Case Type
              </label>
              <select
                name="case_type"
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-primary-200 focus:border-primary-500 focus:bg-white transition-all duration-300"
                value={formData.case_type}
                onChange={handleChange}
              >
                <option value="Civil">🏛️ Civil</option>
                <option value="Criminal">🚔 Criminal</option>
                <option value="Family">👨‍👩‍👧‍👦 Family</option>
                <option value="Corporate">🏢 Corporate</option>
              </select>
            </div>

            <Input
              label="Location"
              type="text"
              name="location"
              icon="📍"
              placeholder="City, State/Country (Optional)"
              value={formData.location}
              onChange={handleChange}
            />
          </div>

          <div className="pt-4">
            <Button
              type="submit"
              loading={loading}
              className="w-full py-4 text-lg"
              size="lg"
            >
              {loading ? 'Uploading Verdict...' : (
                <>
                  <span className="mr-2">📤</span>
                  Upload Verdict
                </>
              )}
            </Button>
          </div>
        </form>
      </Card>

      {/* Recent Verdicts */}
      <Card className="p-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">
          <span className="mr-3">📋</span>
          Recent Verdicts
        </h2>
        
        {verdicts.length > 0 ? (
          <div className="space-y-4">
            {verdicts.slice(0, 5).map((verdict) => (
              <Card key={verdict.id} className="p-4 hover:shadow-md">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <Badge variant="info" size="sm">
                        {verdict.case_type}
                      </Badge>
                      <h3 className="font-semibold text-gray-900 text-sm">
                        {verdict.case_title}
                      </h3>
                    </div>
                    <div className="flex items-center space-x-6 text-xs text-gray-500">
                      <span>👤 {verdict.lawyer1_name}</span>
                      <span className="text-gray-300">vs</span>
                      <span>👤 {verdict.lawyer2_name}</span>
                    </div>
                  </div>
                  <div className="ml-4 text-center">
                    <div className="flex items-center text-green-600 font-medium">
                      <span className="mr-1">🏆</span>
                      <span className="text-sm">{verdict.winner_name}</span>
                    </div>
                    <div className="text-xs text-gray-500">Winner</div>
                  </div>
                </div>
              </Card>
            ))}
            {verdicts.length > 5 && (
              <div className="text-center pt-4">
                <Button variant="ghost">
                  View All {verdicts.length} Verdicts
                </Button>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="w-20 h-20 mx-auto mb-4 bg-gray-100 rounded-2xl flex items-center justify-center">
              <span className="text-gray-400 text-2xl">📄</span>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Verdicts Yet</h3>
            <p className="text-gray-500 mb-4">Upload your first verdict to start tracking case outcomes.</p>
            <p className="text-sm text-gray-400">Verdicts help improve AI predictions and lawyer performance analytics.</p>
          </div>
        )}
      </Card>
    </div>
  );
};

export default AdminUploadVerdict;