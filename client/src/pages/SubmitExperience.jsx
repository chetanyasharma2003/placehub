import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../context/ToastContext.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';

const SubmitExperience = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [step, setStep] = useState(1);

  const [formData, setFormData] = useState({
    company: '',
    position: '',
    year: new Date().getFullYear(),
    hiringType: 'FULL_TIME',
    result: 'SELECTED',
    rounds: 3,
    difficulty: 'MEDIUM',
    ctc: '',
    tips: '',
    mistakes: '',
    overallRating: 3,
  });

  const validateForm = () => {
    const newErrors = {};

    if (!formData.company.trim()) newErrors.company = 'Company name is required';
    if (!formData.position.trim()) newErrors.position = 'Position is required';
    if (!formData.rounds || formData.rounds < 1) newErrors.rounds = 'Number of rounds required';
    if (step === 2) {
      if (!formData.tips.trim()) newErrors.tips = 'Share at least one tip';
    }

    return newErrors;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
  };

  const handleNext = () => {
    const newErrors = validateForm();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    setStep(2);
  };

  const handleBack = () => {
    setStep(1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validateForm();

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);

    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Here you would call your API
      // await submitExperience(formData);

      toast.success('Experience submitted successfully! Thank you for sharing.');
      setTimeout(() => navigate('/companies'), 2000);
    } catch (err) {
      const message = err.response?.data?.error?.message || 'Failed to submit experience';
      toast.error(message);
      setErrors({ form: message });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center">
        <LoadingSpinner size="lg" text="Submitting your experience..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 py-12">
      <div className="container max-w-2xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Share Your Experience</h1>
          <p className="text-blue-200">Help other students prepare by sharing your interview journey</p>
        </div>

        {/* Progress Steps */}
        <div className="mb-8 flex items-center justify-between">
          <div className="flex items-center">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
              step >= 1 ? 'bg-blue-500 text-white' : 'bg-gray-600 text-gray-300'
            }`}>
              1
            </div>
            <span className="text-blue-200 ml-3">Interview Details</span>
          </div>
          <div className={`flex-1 h-1 mx-4 ${step >= 2 ? 'bg-blue-500' : 'bg-gray-600'}`}></div>
          <div className="flex items-center">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
              step >= 2 ? 'bg-blue-500 text-white' : 'bg-gray-600 text-gray-300'
            }`}>
              2
            </div>
            <span className="text-blue-200 ml-3">Tips & Feedback</span>
          </div>
        </div>

        {/* Form Card */}
        <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-8">
          {errors.form && (
            <div className="bg-red-500/20 border border-red-500/50 text-red-200 px-4 py-3 rounded-lg mb-6">
              <p className="font-medium">{errors.form}</p>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {step === 1 ? (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-white">Interview Details</h2>

                {/* Company */}
                <div>
                  <label className="block text-blue-200 font-medium mb-2">Company Name*</label>
                  <input
                    type="text"
                    name="company"
                    value={formData.company}
                    onChange={handleChange}
                    className={`w-full px-4 py-2 bg-white/10 border rounded-lg text-white placeholder-blue-300 focus:outline-none transition-colors ${
                      errors.company
                        ? 'border-red-500 bg-red-500/20'
                        : 'border-white/20 focus:border-blue-400'
                    }`}
                    placeholder="e.g., Google, Microsoft, Amazon"
                  />
                  {errors.company && <p className="text-red-400 text-sm mt-1">{errors.company}</p>}
                </div>

                {/* Position */}
                <div>
                  <label className="block text-blue-200 font-medium mb-2">Position*</label>
                  <input
                    type="text"
                    name="position"
                    value={formData.position}
                    onChange={handleChange}
                    className={`w-full px-4 py-2 bg-white/10 border rounded-lg text-white placeholder-blue-300 focus:outline-none transition-colors ${
                      errors.position
                        ? 'border-red-500 bg-red-500/20'
                        : 'border-white/20 focus:border-blue-400'
                    }`}
                    placeholder="e.g., Software Engineer, Data Scientist"
                  />
                  {errors.position && <p className="text-red-400 text-sm mt-1">{errors.position}</p>}
                </div>

                {/* Year */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-blue-200 font-medium mb-2">Year</label>
                    <select
                      name="year"
                      value={formData.year}
                      onChange={handleChange}
                      className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:border-blue-400"
                    >
                      {[2024, 2023, 2022, 2021].map((y) => (
                        <option key={y} value={y} className="bg-slate-900">{y}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-blue-200 font-medium mb-2">Hiring Type</label>
                    <select
                      name="hiringType"
                      value={formData.hiringType}
                      onChange={handleChange}
                      className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:border-blue-400"
                    >
                      <option value="FULL_TIME" className="bg-slate-900">Full Time</option>
                      <option value="INTERNSHIP" className="bg-slate-900">Internship</option>
                      <option value="CONTRACT" className="bg-slate-900">Contract</option>
                    </select>
                  </div>
                </div>

                {/* Result & CTC */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-blue-200 font-medium mb-2">Result</label>
                    <select
                      name="result"
                      value={formData.result}
                      onChange={handleChange}
                      className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:border-blue-400"
                    >
                      <option value="SELECTED" className="bg-slate-900">Selected</option>
                      <option value="REJECTED" className="bg-slate-900">Rejected</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-blue-200 font-medium mb-2">CTC (LPA)</label>
                    <input
                      type="number"
                      name="ctc"
                      value={formData.ctc}
                      onChange={handleChange}
                      className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-blue-300 focus:outline-none focus:border-blue-400"
                      placeholder="25"
                      min="0"
                      step="0.5"
                    />
                  </div>
                </div>

                {/* Rounds & Difficulty */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-blue-200 font-medium mb-2">Number of Rounds*</label>
                    <input
                      type="number"
                      name="rounds"
                      value={formData.rounds}
                      onChange={handleChange}
                      className={`w-full px-4 py-2 bg-white/10 border rounded-lg text-white focus:outline-none transition-colors ${
                        errors.rounds
                          ? 'border-red-500 bg-red-500/20'
                          : 'border-white/20 focus:border-blue-400'
                      }`}
                      min="1"
                      max="10"
                    />
                    {errors.rounds && <p className="text-red-400 text-sm mt-1">{errors.rounds}</p>}
                  </div>

                  <div>
                    <label className="block text-blue-200 font-medium mb-2">Overall Difficulty</label>
                    <select
                      name="difficulty"
                      value={formData.difficulty}
                      onChange={handleChange}
                      className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:border-blue-400"
                    >
                      <option value="EASY" className="bg-slate-900">Easy</option>
                      <option value="MEDIUM" className="bg-slate-900">Medium</option>
                      <option value="HARD" className="bg-slate-900">Hard</option>
                    </select>
                  </div>
                </div>

                {/* Rating */}
                <div>
                  <label className="block text-blue-200 font-medium mb-2">Overall Experience Rating</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((rating) => (
                      <button
                        key={rating}
                        type="button"
                        onClick={() => setFormData({ ...formData, overallRating: rating })}
                        className={`text-3xl transition-transform ${
                          formData.overallRating >= rating ? 'scale-125 text-yellow-400' : 'text-gray-400'
                        }`}
                      >
                        ★
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-white">Tips & Feedback</h2>

                {/* Tips */}
                <div>
                  <label className="block text-blue-200 font-medium mb-2">Tips for Others*</label>
                  <textarea
                    name="tips"
                    value={formData.tips}
                    onChange={handleChange}
                    className={`w-full px-4 py-2 bg-white/10 border rounded-lg text-white placeholder-blue-300 focus:outline-none transition-colors ${
                      errors.tips
                        ? 'border-red-500 bg-red-500/20'
                        : 'border-white/20 focus:border-blue-400'
                    }`}
                    placeholder="Share tips that helped you prepare and ace the interview..."
                    rows="4"
                  />
                  {errors.tips && <p className="text-red-400 text-sm mt-1">{errors.tips}</p>}
                </div>

                {/* Mistakes */}
                <div>
                  <label className="block text-blue-200 font-medium mb-2">Common Mistakes to Avoid</label>
                  <textarea
                    name="mistakes"
                    value={formData.mistakes}
                    onChange={handleChange}
                    className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-blue-300 focus:outline-none focus:border-blue-400"
                    placeholder="What mistakes did you observe? What should others avoid?"
                    rows="4"
                  />
                </div>

                <p className="text-blue-200 text-sm">
                  ℹ️ Your experience will be reviewed before publishing to maintain quality. Thank you for helping the community!
                </p>
              </div>
            )}

            {/* Buttons */}
            <div className="mt-8 flex gap-4">
              {step === 2 && (
                <button
                  type="button"
                  onClick={handleBack}
                  className="flex-1 px-6 py-3 bg-white/10 text-blue-200 rounded-lg font-semibold hover:bg-white/20 border border-white/20 transition-colors"
                >
                  Back
                </button>
              )}

              {step === 1 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg font-semibold hover:shadow-lg hover:shadow-blue-500/50 transition-all"
                >
                  Next
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg font-semibold hover:shadow-lg hover:shadow-green-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Submitting...' : 'Submit Experience'}
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Info Box */}
        <div className="mt-8 bg-blue-500/20 border border-blue-400/30 rounded-lg p-6">
          <h3 className="text-white font-semibold mb-2">✅ Quality Guidelines</h3>
          <ul className="text-blue-200 text-sm space-y-1">
            <li>• Be specific about the interview process</li>
            <li>• Share genuine tips from your experience</li>
            <li>• Avoid sharing sensitive company information</li>
            <li>• No spam, promotional content, or abuse</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default SubmitExperience;
