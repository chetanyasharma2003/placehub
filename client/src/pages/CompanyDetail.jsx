import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getCompanyBySlug, getCompanyDrives, getCompanyStatistics } from '../api/companies.js';
import { useToast } from '../context/ToastContext.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';

const CompanyDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [company, setCompany] = useState(null);
  const [drives, setDrives] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    loadCompanyDetails();
  }, [slug]);

  const loadCompanyDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      const companyData = await getCompanyBySlug(slug);
      setCompany(companyData);

      try {
        const drivesResult = await getCompanyDrives(companyData._id);
        setDrives(drivesResult?.data || []);
      } catch (err) {
        console.warn('Failed to load drives:', err);
      }

      try {
        const statsData = await getCompanyStatistics(companyData._id);
        setStats(statsData);
      } catch (err) {
        console.warn('Failed to load statistics:', err);
      }
    } catch (err) {
      const errorMessage = err.response?.data?.error?.message || 'Failed to load company details';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading company details..." />
      </div>
    );
  }

  if (error || !company) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center px-4">
        <div className="text-center">
          <p className="text-6xl mb-4">❌</p>
          <h1 className="text-3xl font-bold text-white mb-4">
            {error ? 'Failed to Load' : 'Company Not Found'}
          </h1>
          <p className="text-blue-200 mb-6">{error || 'The company you are looking for does not exist.'}</p>
          <button
            onClick={() => navigate('/companies')}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
          >
            ← Back to Companies
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
      {/* Hero Section */}
      <div className="relative overflow-hidden border-b border-white/10">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-purple-500/10"></div>
        <div className="container py-12 relative">
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() => navigate('/companies')}
              className="text-blue-400 hover:text-blue-300 flex items-center gap-2"
            >
              ← Back
            </button>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-5xl font-bold text-white mb-2">{company.name}</h1>
              <p className="text-blue-200 text-lg">{company.industry}</p>
              {company.website && (
                <a href={company.website} target="_blank" rel="noopener noreferrer" className="text-blue-300 hover:text-blue-200 mt-3 inline-block">
                  Visit Website →
                </a>
              )}
            </div>
            <div className="text-right">
              <p className="text-blue-200 text-sm mb-1">Hiring Status</p>
              <span className={`inline-block px-4 py-2 rounded-full text-sm font-bold ${
                company.hiringStatus === 'OPEN'
                  ? 'bg-green-500/30 text-green-300 border border-green-400/30'
                  : 'bg-gray-500/30 text-gray-300 border border-gray-400/30'
              }`}>
                {company.hiringStatus}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Info Cards */}
      <div className="container py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-6">
            <p className="text-blue-200 text-sm mb-1">Avg Package</p>
            <p className="text-3xl font-bold bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">
              {stats?.avgPackage || company.avgPackage || 'N/A'} LPA
            </p>
          </div>
          <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-6">
            <p className="text-blue-200 text-sm mb-1">Highest Package</p>
            <p className="text-3xl font-bold text-white">{stats?.highestPackage || company.highestPackage || 'N/A'} LPA</p>
          </div>
          <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-6">
            <p className="text-blue-200 text-sm mb-1">Founded</p>
            <p className="text-3xl font-bold text-white">{company.founded || 2000}</p>
          </div>
          <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-6">
            <p className="text-blue-200 text-sm mb-1">Status</p>
            <p className="text-3xl font-bold text-blue-300">{company.hiringStatus}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex space-x-4 mb-8 border-b border-white/10">
          {['overview', 'drives', 'statistics'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`py-3 px-6 font-medium border-b-2 transition-colors ${
                activeTab === tab
                  ? 'text-blue-300 border-blue-400'
                  : 'text-blue-300/50 border-transparent hover:text-blue-300'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div>
          {activeTab === 'overview' && (
            <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-xl font-bold text-white mb-4">About</h3>
                  <p className="text-blue-200 leading-relaxed">{company.description || `${company.name} is a leading company in the ${company.industry} industry.`}</p>

                  <h3 className="text-xl font-bold text-white mt-6 mb-4">Tech Stack</h3>
                  <div className="flex flex-wrap gap-2">
                    {company.technologies?.slice(0, 5).map((tech, idx) => (
                      <span key={idx} className="bg-blue-500/30 text-blue-300 px-3 py-1 rounded-full text-sm border border-blue-400/30">
                        {tech}
                      </span>
                    )) || (
                      <span className="text-blue-300/50 text-sm">Information not available</span>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-white mb-4">Company Details</h3>
                  <div className="space-y-4">
                    <div>
                      <p className="text-blue-200 text-sm">Website</p>
                      <p className="text-white font-medium">{company.website || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-blue-200 text-sm">Industry</p>
                      <p className="text-white font-medium">{company.industry}</p>
                    </div>
                    <div>
                      <p className="text-blue-200 text-sm">Hiring Status</p>
                      <p className="text-white font-medium">{company.hiringStatus}</p>
                    </div>
                  </div>
                </div>
              </div>

              <button
                onClick={() => toast.success('Apply functionality coming soon!')}
                className="mt-8 w-full px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg font-semibold hover:shadow-lg hover:shadow-blue-500/50 transition-all"
              >
                Apply Now →
              </button>
            </div>
          )}

          {activeTab === 'drives' && (
            <div className="space-y-4">
              {drives.length > 0 ? (
                drives.map((drive) => (
                  <div key={drive._id} className="card p-6">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-lg font-bold text-gray-800">{drive.role}</h3>
                        <div className="mt-2 space-y-1 text-sm text-gray-600">
                          <p>Type: {drive.type}</p>
                          <p>Package: {drive.package?.totalLPA} LPA</p>
                          <p>
                            Deadline:{' '}
                            {new Date(drive.registrationDeadline).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <button className="btn btn-primary">View Drive</button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="card p-8 text-center text-gray-500">No placement drives available</div>
              )}
            </div>
          )}

          {activeTab === 'statistics' && (
            <div className="card p-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-lg font-bold text-gray-800 mb-4">Package Statistics</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Average Package</span>
                      <span className="font-bold text-gray-800">{stats?.avgPackage} LPA</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Highest Package</span>
                      <span className="font-bold text-gray-800">{stats?.highestPackage} LPA</span>
                    </div>
                  </div>
                </div>

                {stats?.yearWiseHiring && stats.yearWiseHiring.length > 0 && (
                  <div>
                    <h3 className="text-lg font-bold text-gray-800 mb-4">Year-wise Hiring</h3>
                    <div className="space-y-3">
                      {stats.yearWiseHiring.map((yearData, idx) => (
                        <div key={idx} className="flex justify-between">
                          <span className="text-gray-600">{yearData.year}</span>
                          <span className="font-bold text-gray-800">{yearData.studentCount} students</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CompanyDetail;
