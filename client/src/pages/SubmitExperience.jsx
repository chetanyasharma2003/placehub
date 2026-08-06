import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { createExperience, submitExperience, updateExperience } from '../api/experiences.js';
import { searchCompanies } from '../api/companies.js';
import { setLoading, setError } from '../store/companiesSlice.js';

const SubmitExperience = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [currentStep, setCurrentStep] = useState(1);
  const [companySearch, setCompanySearch] = useState('');
  const [companyOptions, setCompanyOptions] = useState([]);
  const [loading, setLoadingState] = useState(false);

  const [formData, setFormData] = useState({
    companyId: '',
    role: '',
    year: new Date().getFullYear(),
    hiringType: 'FULL_TIME',
    outcome: 'SELECTED',
    difficulty: 3,
    overallRating: 3,
    roundCount: 3,
    rounds: [
      { type: 'ONLINE_ASSESSMENT', duration: '90 minutes', difficulty: 'MEDIUM', topics: [] },
      { type: 'TECHNICAL_INTERVIEW', duration: '60 minutes', difficulty: 'MEDIUM', topics: [] },
      { type: 'HR', duration: '30 minutes', difficulty: 'EASY', topics: [] },
    ],
    ctc: 0,
    tips: [],
    mistakes: [],
  });

  const handleCompanySearch = async (e) => {
    const query = e.target.value;
    setCompanySearch(query);

    if (query.length > 2) {
      try {
        const suggestions = await searchCompanies(query, 10);
        setCompanyOptions(suggestions);
      } catch (error) {
        console.error('Error searching companies:', error);
      }
    }
  };

  const handleSelectCompany = (company) => {
    setFormData({ ...formData, companyId: company._id });
    setCompanySearch(company.name);
    setCompanyOptions([]);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleRoundChange = (index, field, value) => {
    const newRounds = [...formData.rounds];
    newRounds[index][field] = value;
    setFormData({ ...formData, rounds: newRounds });
  };

  const addTip = () => {
    setFormData({ ...formData, tips: [...formData.tips, ''] });
  };

  const updateTip = (index, value) => {
    const newTips = [...formData.tips];
    newTips[index] = value;
    setFormData({ ...formData, tips: newTips });
  };

  const addMistake = () => {
    setFormData({ ...formData, mistakes: [...formData.mistakes, ''] });
  };

  const updateMistake = (index, value) => {
    const newMistakes = [...formData.mistakes];
    newMistakes[index] = value;
    setFormData({ ...formData, mistakes: newMistakes });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoadingState(true);

    try {
      // Validate required fields
      if (!formData.companyId || !formData.role) {
        alert('Please fill in company and role');
        setLoadingState(false);
        return;
      }

      // Create experience
      const experience = await createExperience(formData);

      // Submit for review
      await submitExperience(experience._id);

      alert('Experience submitted successfully! It will be reviewed by moderators.');
      navigate('/experiences');
    } catch (error) {
      alert('Error submitting experience: ' + error.message);
      dispatch(setError(error.message));
    } finally {
      setLoadingState(false);
    }
  };

  const renderStep1 = () => (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Step 1: Company & Role</h2>

      {/* Company Search */}
      <div>
        <label className="block text-gray-700 font-medium mb-2">Company *</label>
        <input
          type="text"
          value={companySearch}
          onChange={handleCompanySearch}
          placeholder="Search company..."
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
        />
        {companyOptions.length > 0 && (
          <div className="mt-2 border border-gray-300 rounded-lg max-h-48 overflow-y-auto">
            {companyOptions.map((company) => (
              <button
                key={company._id}
                onClick={() => handleSelectCompany(company)}
                className="w-full text-left px-4 py-2 hover:bg-blue-50 border-b last:border-b-0"
              >
                <div className="font-medium text-gray-800">{company.name}</div>
                <div className="text-sm text-gray-500">{company.industry}</div>
              </button>
            ))}
          </div>
        )}
        {formData.companyId && (
          <p className="text-green-600 text-sm mt-2">✓ Company selected</p>
        )}
      </div>

      {/* Role */}
      <div>
        <label className="block text-gray-700 font-medium mb-2">Role *</label>
        <input
          type="text"
          name="role"
          value={formData.role}
          onChange={handleInputChange}
          placeholder="e.g., Software Engineer, Product Manager"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
        />
      </div>

      {/* Year */}
      <div>
        <label className="block text-gray-700 font-medium mb-2">Year</label>
        <select
          name="year"
          value={formData.year}
          onChange={handleInputChange}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
        >
          {[2023, 2024, 2025, 2026].map((year) => (
            <option key={year} value={year}>
              {year}
            </option>
          ))}
        </select>
      </div>

      {/* Hiring Type */}
      <div>
        <label className="block text-gray-700 font-medium mb-2">Hiring Type</label>
        <select
          name="hiringType"
          value={formData.hiringType}
          onChange={handleInputChange}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
        >
          <option value="INTERNSHIP">Internship</option>
          <option value="FULL_TIME">Full Time</option>
          <option value="INTERN_PPO">Intern + PPO</option>
        </select>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Step 2: Interview Details</h2>

      {/* Outcome */}
      <div>
        <label className="block text-gray-700 font-medium mb-2">Outcome</label>
        <select
          name="outcome"
          value={formData.outcome}
          onChange={handleInputChange}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
        >
          <option value="SELECTED">Selected</option>
          <option value="REJECTED">Rejected</option>
          <option value="WAITING">Waiting</option>
        </select>
      </div>

      {/* Difficulty */}
      <div>
        <label className="block text-gray-700 font-medium mb-2">
          Overall Difficulty: {formData.difficulty}/5
        </label>
        <input
          type="range"
          name="difficulty"
          min="1"
          max="5"
          value={formData.difficulty}
          onChange={handleInputChange}
          className="w-full"
        />
      </div>

      {/* Rating */}
      <div>
        <label className="block text-gray-700 font-medium mb-2">
          Overall Experience: {formData.overallRating}/5
        </label>
        <input
          type="range"
          name="overallRating"
          min="1"
          max="5"
          value={formData.overallRating}
          onChange={handleInputChange}
          className="w-full"
        />
      </div>

      {/* Number of Rounds */}
      <div>
        <label className="block text-gray-700 font-medium mb-2">Number of Rounds</label>
        <input
          type="number"
          name="roundCount"
          min="1"
          max="10"
          value={formData.roundCount}
          onChange={handleInputChange}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
        />
      </div>

      {/* CTC (if selected) */}
      {formData.outcome === 'SELECTED' && (
        <div>
          <label className="block text-gray-700 font-medium mb-2">CTC (in LPA)</label>
          <input
            type="number"
            name="ctc"
            min="0"
            step="0.5"
            value={formData.ctc}
            onChange={handleInputChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
          />
        </div>
      )}
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Step 3: Interview Rounds</h2>

      {formData.rounds.map((round, index) => (
        <div key={index} className="border border-gray-300 rounded-lg p-4">
          <h3 className="text-lg font-bold text-gray-800 mb-3">Round {index + 1}</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-700 font-medium mb-2">Round Type</label>
              <select
                value={round.type}
                onChange={(e) => handleRoundChange(index, 'type', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
              >
                <option value="ONLINE_ASSESSMENT">Online Assessment</option>
                <option value="TECHNICAL_INTERVIEW">Technical Interview</option>
                <option value="SYSTEM_DESIGN">System Design</option>
                <option value="MANAGERIAL">Managerial</option>
                <option value="HR">HR</option>
              </select>
            </div>

            <div>
              <label className="block text-gray-700 font-medium mb-2">Duration</label>
              <input
                type="text"
                value={round.duration}
                onChange={(e) => handleRoundChange(index, 'duration', e.target.value)}
                placeholder="e.g., 90 minutes"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-gray-700 font-medium mb-2">Difficulty</label>
              <select
                value={round.difficulty}
                onChange={(e) => handleRoundChange(index, 'difficulty', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
              >
                <option value="EASY">Easy</option>
                <option value="MEDIUM">Medium</option>
                <option value="HARD">Hard</option>
              </select>
            </div>

            <div>
              <label className="block text-gray-700 font-medium mb-2">Topics (comma separated)</label>
              <input
                type="text"
                value={round.topics?.join(', ') || ''}
                onChange={(e) =>
                  handleRoundChange(
                    index,
                    'topics',
                    e.target.value.split(',').map((t) => t.trim())
                  )
                }
                placeholder="e.g., Arrays, Trees, DP"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  const renderStep4 = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Step 4: Tips & Mistakes</h2>

      {/* Tips */}
      <div>
        <h3 className="text-lg font-bold text-gray-800 mb-3">Tips for Future Students</h3>
        {formData.tips.map((tip, index) => (
          <input
            key={index}
            type="text"
            value={tip}
            onChange={(e) => updateTip(index, e.target.value)}
            placeholder={`Tip ${index + 1}`}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg mb-2 focus:outline-none focus:border-blue-500"
          />
        ))}
        <button
          onClick={addTip}
          className="btn btn-secondary text-sm"
        >
          + Add Tip
        </button>
      </div>

      {/* Mistakes */}
      <div>
        <h3 className="text-lg font-bold text-gray-800 mb-3">Common Mistakes</h3>
        {formData.mistakes.map((mistake, index) => (
          <input
            key={index}
            type="text"
            value={mistake}
            onChange={(e) => updateMistake(index, e.target.value)}
            placeholder={`Mistake ${index + 1}`}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg mb-2 focus:outline-none focus:border-blue-500"
          />
        ))}
        <button
          onClick={addMistake}
          className="btn btn-secondary text-sm"
        >
          + Add Mistake
        </button>
      </div>
    </div>
  );

  const renderStep5 = () => (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Step 5: Review & Submit</h2>

      <div className="bg-blue-50 p-6 rounded-lg space-y-3">
        <h3 className="text-lg font-bold text-gray-800">Your Experience Summary</h3>

        <div className="space-y-2 text-sm">
          <p>
            <span className="font-medium text-gray-700">Company:</span> {companySearch || 'Not selected'}
          </p>
          <p>
            <span className="font-medium text-gray-700">Role:</span> {formData.role || 'Not filled'}
          </p>
          <p>
            <span className="font-medium text-gray-700">Outcome:</span> {formData.outcome}
          </p>
          <p>
            <span className="font-medium text-gray-700">Difficulty:</span> {formData.difficulty}/5
          </p>
          <p>
            <span className="font-medium text-gray-700">Rating:</span> {formData.overallRating}/5
          </p>
          <p>
            <span className="font-medium text-gray-700">Rounds:</span> {formData.roundCount}
          </p>
          {formData.ctc > 0 && (
            <p>
              <span className="font-medium text-gray-700">CTC:</span> {formData.ctc} LPA
            </p>
          )}
        </div>

        <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded text-sm text-gray-700">
          <p className="font-medium mb-2">📋 Before submitting:</p>
          <ul className="list-disc list-inside space-y-1">
            <li>Ensure all information is accurate</li>
            <li>Your submission will be reviewed by moderators</li>
            <li>Once published, it helps thousands of students</li>
            <li>You can edit your experience anytime</li>
          </ul>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="container py-6">
          <h1 className="text-3xl font-bold text-gray-800">Share Your Interview Experience</h1>
          <p className="text-gray-600 mt-2">Help thousands of students prepare better</p>
        </div>
      </div>

      <div className="container py-8">
        {/* Progress Indicator */}
        <div className="mb-8">
          <div className="flex justify-between items-center">
            {[1, 2, 3, 4, 5].map((step) => (
              <div key={step} className="flex items-center flex-1">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white ${
                    step <= currentStep ? 'bg-blue-600' : 'bg-gray-300'
                  }`}
                >
                  {step}
                </div>
                {step < 5 && (
                  <div
                    className={`flex-1 h-1 mx-2 ${step < currentStep ? 'bg-blue-600' : 'bg-gray-300'}`}
                  ></div>
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-between text-sm text-gray-600 mt-2">
            <span>Company</span>
            <span>Details</span>
            <span>Rounds</span>
            <span>Tips</span>
            <span>Review</span>
          </div>
        </div>

        {/* Form Content */}
        <div className="card p-8 max-w-2xl mx-auto">
          {currentStep === 1 && renderStep1()}
          {currentStep === 2 && renderStep2()}
          {currentStep === 3 && renderStep3()}
          {currentStep === 4 && renderStep4()}
          {currentStep === 5 && renderStep5()}

          {/* Navigation Buttons */}
          <div className="flex justify-between mt-8">
            <button
              onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
              disabled={currentStep === 1}
              className="btn btn-secondary disabled:opacity-50"
            >
              ← Previous
            </button>

            {currentStep < 5 ? (
              <button
                onClick={() => setCurrentStep(currentStep + 1)}
                className="btn btn-primary"
              >
                Next →
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="btn btn-primary disabled:opacity-50"
              >
                {loading ? 'Submitting...' : 'Submit Experience'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SubmitExperience;
