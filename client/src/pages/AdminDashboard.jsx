import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import client from '../api/client.js';

const AdminDashboard = () => {
  const { user } = useSelector((state) => state.auth);
  const [activeTab, setActiveTab] = useState('experiences');
  const [experiences, setExperiences] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Check if user is admin
    if (user?.role !== 'ADMIN') {
      // Redirect to home or show error
      window.location.href = '/';
      return;
    }

    loadAdminData();
  }, [activeTab, user]);

  const loadAdminData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'experiences') {
        const response = await client.get('/experiences?status=SUBMITTED&limit=50');
        setExperiences(response.data.data);
      } else if (activeTab === 'analytics') {
        const response = await client.get('/admin/analytics');
        setStats(response.data.data);
      }
    } catch (error) {
      console.error('Error loading admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (experienceId) => {
    try {
      await client.post(`/admin/experiences/${experienceId}/approve`);
      setExperiences(experiences.filter((exp) => exp._id !== experienceId));
      alert('Experience approved!');
    } catch (error) {
      alert('Error approving experience: ' + error.message);
    }
  };

  const handleReject = async (experienceId, reason) => {
    const rejectionReason = prompt('Enter rejection reason:');
    if (rejectionReason) {
      try {
        await client.post(`/admin/experiences/${experienceId}/reject`, {
          reason: rejectionReason,
        });
        setExperiences(experiences.filter((exp) => exp._id !== experienceId));
        alert('Experience rejected!');
      } catch (error) {
        alert('Error rejecting experience: ' + error.message);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white">
        <div className="container py-8">
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-purple-100 mt-2">Moderation, analytics, and content management</p>
        </div>
      </div>

      <div className="container py-8">
        {/* Tabs */}
        <div className="flex space-x-4 mb-8 border-b border-gray-200">
          {['Experiences', 'Companies', 'Users', 'Analytics'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab.toLowerCase())}
              className={`py-3 px-6 font-medium border-b-2 transition-colors ${
                activeTab === tab.toLowerCase()
                  ? 'text-purple-600 border-purple-600'
                  : 'text-gray-600 border-transparent hover:text-gray-800'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Content */}
        {activeTab === 'experiences' && (
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-6">
              Pending Experiences for Moderation
            </h2>

            {loading ? (
              <div className="text-center text-gray-500 py-8">Loading...</div>
            ) : experiences.length > 0 ? (
              <div className="space-y-4">
                {experiences.map((exp) => (
                  <div key={exp._id} className="card p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="text-lg font-bold text-gray-800">
                          {exp.companyId?.name} — {exp.role}
                        </h3>
                        <p className="text-sm text-gray-600 mt-2">
                          Submitted by:{' '}
                          <span className="font-medium">{exp.authorId?.name}</span>
                        </p>
                        <div className="mt-3 flex gap-2">
                          <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                            Outcome: {exp.outcome}
                          </span>
                          <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded">
                            Difficulty: {exp.difficulty}/5
                          </span>
                          <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                            Rounds: {exp.rounds?.length || 0}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mt-3">
                          Quality Score: <span className="font-bold text-gray-800">{exp.qualityScore}</span>
                        </p>
                      </div>

                      {/* Action Buttons */}
                      <div className="space-y-2">
                        <button
                          onClick={() => handleApprove(exp._id)}
                          className="w-full bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 font-medium"
                        >
                          ✓ Approve
                        </button>
                        <button
                          onClick={() => handleReject(exp._id)}
                          className="w-full bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 font-medium"
                        >
                          ✗ Reject
                        </button>
                        <button className="w-full bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 font-medium">
                          👁️ View
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="card p-8 text-center text-gray-500">
                No pending experiences to moderate
              </div>
            )}
          </div>
        )}

        {activeTab === 'companies' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Manage Companies</h2>
              <button className="btn btn-primary">+ Add Company</button>
            </div>

            <div className="card p-6">
              <p className="text-center text-gray-500">
                Company management interface coming soon...
              </p>
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-6">User Management</h2>

            <div className="card p-6">
              <p className="text-center text-gray-500">
                User management interface coming soon...
              </p>
            </div>
          </div>
        )}

        {activeTab === 'analytics' && (
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Platform Analytics</h2>

            {loading ? (
              <div className="text-center text-gray-500 py-8">Loading analytics...</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                <div className="card p-6">
                  <p className="text-gray-600 text-sm">Total Users</p>
                  <p className="text-3xl font-bold text-blue-600">1,234</p>
                  <p className="text-xs text-gray-500 mt-2">+12% this month</p>
                </div>

                <div className="card p-6">
                  <p className="text-gray-600 text-sm">Interview Experiences</p>
                  <p className="text-3xl font-bold text-green-600">856</p>
                  <p className="text-xs text-gray-500 mt-2">+43 this week</p>
                </div>

                <div className="card p-6">
                  <p className="text-gray-600 text-sm">Companies Listed</p>
                  <p className="text-3xl font-bold text-purple-600">156</p>
                  <p className="text-xs text-gray-500 mt-2">+2 this week</p>
                </div>

                <div className="card p-6">
                  <p className="text-gray-600 text-sm">Avg Placement Rate</p>
                  <p className="text-3xl font-bold text-orange-600">68%</p>
                  <p className="text-xs text-gray-500 mt-2">By verification</p>
                </div>
              </div>
            )}

            {/* Analytics Sections */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Users by Branch */}
              <div className="card p-6">
                <h3 className="text-lg font-bold text-gray-800 mb-4">Users by Branch</h3>
                <div className="space-y-3">
                  {['CSE', 'ECE', 'ME', 'CE', 'EE', 'IT'].map((branch) => (
                    <div key={branch} className="flex items-center justify-between">
                      <span className="text-gray-700">{branch}</span>
                      <div className="flex-1 mx-4 h-2 bg-gray-200 rounded-full">
                        <div
                          className="h-2 bg-blue-600 rounded-full"
                          style={{ width: `${Math.random() * 100}%` }}
                        ></div>
                      </div>
                      <span className="text-gray-800 font-medium w-12 text-right">
                        {Math.floor(Math.random() * 500)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Top Companies */}
              <div className="card p-6">
                <h3 className="text-lg font-bold text-gray-800 mb-4">Most Active Companies</h3>
                <div className="space-y-3">
                  {[
                    { name: 'Microsoft', experiences: 143 },
                    { name: 'Amazon', experiences: 128 },
                    { name: 'Google', experiences: 112 },
                    { name: 'Meta', experiences: 89 },
                    { name: 'Apple', experiences: 76 },
                  ].map((company, idx) => (
                    <div key={idx} className="flex items-center justify-between">
                      <span className="text-gray-700">{company.name}</span>
                      <span className="font-medium text-blue-600">{company.experiences} exp.</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Placement Stats */}
              <div className="card p-6">
                <h3 className="text-lg font-bold text-gray-800 mb-4">Placement by Graduation Year</h3>
                <div className="space-y-3">
                  {[2023, 2024, 2025, 2026].map((year) => (
                    <div key={year} className="flex items-center justify-between">
                      <span className="text-gray-700">Class of {year}</span>
                      <span className="font-medium text-green-600">{Math.floor(Math.random() * 40 + 50)}%</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent Activity */}
              <div className="card p-6">
                <h3 className="text-lg font-bold text-gray-800 mb-4">Recent Activity</h3>
                <div className="space-y-3 text-sm">
                  <p className="text-gray-600">✓ 12 new experiences submitted</p>
                  <p className="text-gray-600">✓ 5 experiences approved</p>
                  <p className="text-gray-600">✓ 2 experiences rejected</p>
                  <p className="text-gray-600">✓ 34 new users registered</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
