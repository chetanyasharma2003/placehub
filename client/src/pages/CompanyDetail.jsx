import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getCompanyBySlug, getCompanyDrives, getCompanyStatistics } from '../api/companies.js';

const CompanyDetail = () => {
  const { slug } = useParams();
  const [company, setCompany] = useState(null);
  const [drives, setDrives] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    loadCompanyDetails();
  }, [slug]);

  const loadCompanyDetails = async () => {
    try {
      setLoading(true);
      const companyData = await getCompanyBySlug(slug);
      setCompany(companyData);

      const drivesResult = await getCompanyDrives(companyData._id);
      setDrives(drivesResult.data);

      const statsData = await getCompanyStatistics(companyData._id);
      setStats(statsData);
    } catch (error) {
      console.error('Error loading company:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen bg-gray-50 flex items-center justify-center">Loading...</div>;
  }

  if (!company) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-800">Company not found</h1>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
        <div className="container py-12">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold">{company.name}</h1>
              <p className="text-blue-100 mt-2">{company.industry}</p>
              {company.website && (
                <a href={company.website} target="_blank" rel="noopener noreferrer" className="text-blue-200 hover:underline mt-2 inline-block">
                  Visit Website →
                </a>
              )}
            </div>
            <div className="text-right">
              <p className="text-blue-100 text-sm">Hiring Status</p>
              <p className="text-2xl font-bold">{company.hiringStatus}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Info Cards */}
      <div className="container py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="card p-6">
            <p className="text-gray-600 text-sm">Avg Package</p>
            <p className="text-2xl font-bold text-green-600">{stats?.avgPackage || 'N/A'} LPA</p>
          </div>
          <div className="card p-6">
            <p className="text-gray-600 text-sm">Highest Package</p>
            <p className="text-2xl font-bold text-green-600">{stats?.highestPackage || 'N/A'} LPA</p>
          </div>
          <div className="card p-6">
            <p className="text-gray-600 text-sm">Founded</p>
            <p className="text-2xl font-bold text-blue-600">{company.foundedYear}</p>
          </div>
          <div className="card p-6">
            <p className="text-gray-600 text-sm">Employees</p>
            <p className="text-2xl font-bold text-blue-600">{company.employeeCount}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex space-x-4 mb-8 border-b border-gray-200">
          {['overview', 'drives', 'statistics'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`py-3 px-6 font-medium border-b-2 transition-colors ${
                activeTab === tab
                  ? 'text-blue-600 border-blue-600'
                  : 'text-gray-600 border-transparent hover:text-gray-800'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div>
          {activeTab === 'overview' && (
            <div className="card p-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-xl font-bold text-gray-800 mb-4">About</h3>
                  <p className="text-gray-700 leading-relaxed">{company.description}</p>

                  <h3 className="text-xl font-bold text-gray-800 mt-6 mb-4">Technologies</h3>
                  <div className="flex flex-wrap gap-2">
                    {company.technologies?.map((tech, idx) => (
                      <span key={idx} className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm">
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-gray-800 mb-4">Details</h3>
                  <div className="space-y-3">
                    <div>
                      <p className="text-gray-600 text-sm">Headquarters</p>
                      <p className="text-gray-800 font-medium">{company.headquarters}</p>
                    </div>
                    <div>
                      <p className="text-gray-600 text-sm">Employees</p>
                      <p className="text-gray-800 font-medium">{company.employeeCount}</p>
                    </div>
                    <div>
                      <p className="text-gray-600 text-sm">Industry</p>
                      <p className="text-gray-800 font-medium">{company.industry}</p>
                    </div>
                  </div>
                </div>
              </div>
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
