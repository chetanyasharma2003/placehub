import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getUpcomingDrives } from '../api/companies.js';
import { setUpcomingDrives, setLoading, setError } from '../store/companiesSlice.js';
import { useToast } from '../context/ToastContext.jsx';

const SkeletonLoader = () => (
  <div className="animate-pulse space-y-4">
    {[...Array(3)].map((_, i) => (
      <div key={i} className="bg-gray-200 h-24 rounded-lg"></div>
    ))}
  </div>
);

const Dashboard = () => {
  const dispatch = useDispatch();
  const toast = useToast();
  const { user } = useSelector((state) => state.auth);
  const { upcomingDrives } = useSelector((state) => state.companies);
  const [loading, setLoadingState] = useState(true);
  const [error, setErrorState] = useState(null);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      setLoadingState(true);
      setErrorState(null);
      const result = await getUpcomingDrives({
        page: 1,
        limit: 8,
        branch: user?.branch,
        graduationYear: user?.graduationYear,
      });
      dispatch(setUpcomingDrives(result.data || []));
    } catch (err) {
      const errorMessage = err.response?.data?.error?.message || 'Failed to load dashboard';
      setErrorState(errorMessage);
      toast.error(errorMessage);
      dispatch(setError(errorMessage));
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
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
      {/* Premium Header */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-purple-500/10"></div>
        <div className="container py-12 relative">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-5xl font-bold text-white mb-2">
                {getGreeting()}, <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">{user?.name?.split(' ')[0]}</span> 👋
              </h1>
              <p className="text-blue-200 text-lg">Your personalized placement journey starts here</p>
            </div>
            <div className="text-6xl">🚀</div>
          </div>
        </div>
      </div>

      <div className="container py-8">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            <p className="font-medium">{error}</p>
            <button onClick={loadDashboard} className="text-red-600 underline text-sm mt-2 hover:no-underline">
              Try again
            </button>
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-6 hover:bg-white/20 transition-all">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-200 text-sm mb-1">Drives Available</p>
                <p className="text-4xl font-bold text-white">{upcomingDrives.length}</p>
              </div>
              <div className="text-5xl">📋</div>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-6 hover:bg-white/20 transition-all">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-200 text-sm mb-1">Avg Package</p>
                <p className="text-4xl font-bold text-white">25<span className="text-xl text-purple-300">LPA</span></p>
              </div>
              <div className="text-5xl">💼</div>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-6 hover:bg-white/20 transition-all">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-pink-200 text-sm mb-1">Preparation</p>
                <p className="text-4xl font-bold text-white">65<span className="text-xl text-pink-300">%</span></p>
              </div>
              <div className="text-5xl">📚</div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Upcoming Drives */}
          <div className="lg:col-span-2">
            <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white">Upcoming Drives</h2>
                <span className="text-blue-400 text-sm font-semibold">Next 30 days</span>
              </div>

              {loading ? (
                <SkeletonLoader />
              ) : upcomingDrives.length > 0 ? (
                <div className="space-y-4">
                  {upcomingDrives.map((drive, idx) => (
                    <div
                      key={drive._id}
                      className="group bg-gradient-to-r from-white/5 to-white/10 border border-white/10 rounded-xl p-5 hover:border-blue-400/50 hover:from-white/10 hover:to-white/20 transition-all duration-300 cursor-pointer"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start space-x-4">
                          <div className="w-14 h-14 bg-gradient-to-br from-blue-400 to-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-lg group-hover:scale-110 transition-transform">
                            {drive.companyId?.name?.charAt(0)}
                          </div>
                          <div>
                            <h3 className="font-bold text-white text-lg">{drive.companyId?.name}</h3>
                            <p className="text-blue-200 text-sm mb-1">{drive.role}</p>
                            <div className="flex items-center space-x-3">
                              <span className="inline-block px-3 py-1 bg-blue-500/20 text-blue-300 rounded-full text-xs font-semibold">
                                {drive.eligibility?.minCGPA} CGPA
                              </span>
                              <span className="inline-block px-3 py-1 bg-purple-500/20 text-purple-300 rounded-full text-xs font-semibold">
                                {drive.location}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-3xl font-bold bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">
                            {drive.package?.totalLPA}<span className="text-sm text-green-300">LPA</span>
                          </p>
                          <p className="text-red-300 text-xs font-semibold mt-1">
                            {Math.max(0, Math.ceil((new Date(drive.registrationDeadline) - new Date()) / (1000 * 60 * 60 * 24)))} days left
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <p className="text-6xl mb-3">🎯</p>
                  <p className="text-blue-200">No upcoming drives. Check back soon!</p>
                </div>
              )}
            </div>
          </div>

          {/* Quick Stats */}
          <div className="space-y-6">
            <div className="bg-gradient-to-br from-blue-500/20 to-blue-600/20 border border-blue-400/30 rounded-2xl p-6">
              <p className="text-blue-200 text-sm font-semibold mb-2">PROFILE COMPLETION</p>
              <div className="mb-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-2xl font-bold text-white">75%</span>
                  <span className="text-blue-300 text-xs">Complete</span>
                </div>
                <div className="w-full bg-blue-900/50 rounded-full h-2 overflow-hidden">
                  <div className="bg-gradient-to-r from-blue-400 to-blue-300 h-2 rounded-full" style={{ width: '75%' }}></div>
                </div>
              </div>
              <p className="text-blue-200 text-sm">Add resume to boost visibility</p>
            </div>

            <div className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-purple-400/30 rounded-2xl p-6">
              <p className="text-purple-200 text-sm font-semibold mb-3">LATEST ACTIVITY</p>
              <div className="space-y-3 text-sm">
                <p className="text-purple-200">✓ Viewed Google careers</p>
                <p className="text-purple-200">✓ Saved Microsoft drive</p>
                <p className="text-purple-200">✓ Read 5 experiences</p>
              </div>
            </div>

            <div className="bg-gradient-to-br from-emerald-500/20 to-teal-500/20 border border-emerald-400/30 rounded-2xl p-6">
              <p className="text-emerald-200 text-sm font-semibold mb-2">RECOMMENDED ACTION</p>
              <button className="w-full mt-2 px-4 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-lg font-semibold hover:shadow-lg hover:shadow-emerald-500/50 transition-all">
                Apply Now →
              </button>
            </div>
          </div>
        </div>

        {/* Preparation Topics */}
        <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-8">
          <h2 className="text-2xl font-bold text-white mb-6">DSA Mastery Tracker</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              { topic: 'Arrays & Strings', progress: 85, icon: '📊' },
              { topic: 'Trees & Graphs', progress: 60, icon: '🌳' },
              { topic: 'Dynamic Programming', progress: 45, icon: '⚡' },
              { topic: 'Searching & Sorting', progress: 90, icon: '🔍' },
            ].map((item) => (
              <div key={item.topic} className="group">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <span className="text-2xl">{item.icon}</span>
                    <span className="text-white font-semibold">{item.topic}</span>
                  </div>
                  <span className="text-blue-300 font-bold">{item.progress}%</span>
                </div>
                <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-blue-400 to-purple-400 h-2 rounded-full group-hover:shadow-lg group-hover:shadow-blue-500/50 transition-all"
                    style={{ width: `${item.progress}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
