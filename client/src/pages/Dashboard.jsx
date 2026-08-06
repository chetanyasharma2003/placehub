import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getUpcomingDrives } from '../api/companies.js';
import { setUpcomingDrives, setLoading, setError } from '../store/companiesSlice.js';

const Dashboard = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { upcomingDrives } = useSelector((state) => state.companies);
  const [loading, setLoadingState] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      setLoadingState(true);
      const result = await getUpcomingDrives({
        page: 1,
        limit: 8,
        branch: user?.branch,
        graduationYear: user?.graduationYear,
      });
      console.log('Upcoming drives:', result.data);
      dispatch(setUpcomingDrives(result.data));
    } catch (error) {
      console.error('Error loading dashboard:', error);
      dispatch(setError(error.message));
    } finally {
      setLoadingState(false);
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="container py-8">
          <h1 className="text-4xl font-bold text-gray-800">
            {getGreeting()}, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-gray-600 mt-2">Let's continue your placement preparation</p>
        </div>
      </div>

      <div className="container py-8">
        {/* Today's Goal Card */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          <div className="lg:col-span-2">
            <div className="card p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Today's Goal</h2>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-gray-700">Complete Binary Search Problems</span>
                  <span className="text-blue-600 font-bold">45%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-blue-600 h-2 rounded-full" style={{ width: '45%' }}></div>
                </div>
                <button className="mt-4 btn btn-primary">Continue →</button>
              </div>
            </div>
          </div>

          {/* Statistics */}
          <div className="space-y-4">
            <div className="card p-6">
              <p className="text-gray-600 text-sm mb-2">Study Hours</p>
              <p className="text-3xl font-bold text-blue-600">18</p>
            </div>
            <div className="card p-6">
              <p className="text-gray-600 text-sm mb-2">Companies Viewed</p>
              <p className="text-3xl font-bold text-green-600">12</p>
            </div>
          </div>
        </div>

        {/* Upcoming Drives */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Upcoming Drives</h2>
          {loading ? (
            <div className="text-center text-gray-500 py-8">Loading...</div>
          ) : upcomingDrives.length > 0 ? (
            <div className="space-y-4">
              {upcomingDrives.map((drive) => (
                <div key={drive._id} className="card p-6 flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-lg flex items-center justify-center text-white font-bold">
                      {drive.companyId?.name?.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-800">{drive.companyId?.name}</h3>
                      <p className="text-gray-600 text-sm">{drive.role}</p>
                      <p className="text-blue-600 text-sm">
                        {Math.ceil((new Date(drive.registrationDeadline) - new Date()) / (1000 * 60 * 60 * 24))} days left
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-green-600 font-bold text-lg">{drive.package?.totalLPA} LPA</p>
                    <button className="btn btn-primary text-sm mt-2">View Details</button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="card p-8 text-center text-gray-500">No upcoming drives</div>
          )}
        </div>

        {/* Preparation Tracker */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Preparation Tracker</h2>
          <div className="card p-6 space-y-6">
            {['DSA', 'DBMS', 'OS', 'CN'].map((subject, idx) => (
              <div key={subject}>
                <div className="flex justify-between mb-2">
                  <span className="font-medium text-gray-800">{subject}</span>
                  <span className="text-blue-600 font-bold">{(idx + 1) * 25}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full"
                    style={{ width: `${(idx + 1) * 25}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bookmarked Companies */}
        <div>
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Your Bookmarks</h2>
          <div className="card p-6">
            <p className="text-center text-gray-500 py-8">No bookmarks yet. Visit companies to bookmark them!</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
