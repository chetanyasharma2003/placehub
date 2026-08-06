import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getCompanies } from '../api/companies.js';
import { setCompanies, setFilters, setLoading } from '../store/companiesSlice.js';

const CompanyCard = ({ company, onClick }) => (
  <div
    onClick={onClick}
    className="group bg-gradient-to-br from-white/10 to-white/5 border border-white/10 rounded-2xl p-6 hover:border-blue-400/50 hover:from-white/20 hover:to-white/15 transition-all duration-300 cursor-pointer hover:scale-105"
  >
    <div className="flex items-start justify-between mb-4">
      <div className="flex items-start space-x-4">
        <div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-2xl group-hover:scale-110 transition-transform">
          {company.name?.charAt(0)}
        </div>
        <div>
          <h3 className="text-lg font-bold text-white group-hover:text-blue-300 transition-colors">{company.name}</h3>
          <p className="text-blue-200 text-sm">{company.industry}</p>
          <p className="text-gray-400 text-xs mt-1">{company.foundedYear} • {company.headquarters}</p>
        </div>
      </div>
      <div className="flex flex-col items-end">
        <p className="text-sm text-blue-200 mb-1">Avg Package</p>
        <p className="text-3xl font-bold bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">
          {company.stats?.avgPackage} LPA
        </p>
      </div>
    </div>

    <div className="mb-4">
      <p className="text-xs text-gray-400 mb-2">TECH STACK</p>
      <div className="flex flex-wrap gap-2">
        {company.technologies?.slice(0, 4).map((tech, idx) => (
          <span
            key={idx}
            className="text-xs bg-blue-500/30 text-blue-300 px-3 py-1 rounded-full border border-blue-400/30"
          >
            {tech}
          </span>
        ))}
      </div>
    </div>

    <div className="flex items-center justify-between pt-4 border-t border-white/10">
      <div>
        <p className="text-xs text-gray-400">Employees</p>
        <p className="text-sm text-white font-semibold">{company.employeeCount}</p>
      </div>
      <span
        className={`px-3 py-1 rounded-full text-xs font-bold ${
          company.hiringStatus === 'OPEN'
            ? 'bg-green-500/30 text-green-300 border border-green-400/30'
            : 'bg-gray-500/30 text-gray-300 border border-gray-400/30'
        }`}
      >
        {company.hiringStatus}
      </span>
    </div>
  </div>
);

const Companies = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { companies, filters, pagination, loading } = useSelector((state) => state.companies);
  const [searchInput, setSearchInput] = useState(filters.search);

  useEffect(() => {
    loadCompanies();
  }, [pagination.page, filters]);

  const loadCompanies = async () => {
    dispatch(setLoading(true));
    try {
      const result = await getCompanies({
        page: pagination.page,
        limit: pagination.limit,
        search: filters.search,
        industry: filters.industry,
        hiringStatus: filters.hiringStatus,
      });
      dispatch(setCompanies(result));
    } catch (error) {
      console.error('Error loading companies:', error);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    dispatch(setFilters({ ...filters, search: searchInput }));
  };

  const handleFilterChange = (filterName, value) => {
    dispatch(setFilters({ ...filters, [filterName]: value }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
      {/* Header */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-purple-500/10"></div>
        <div className="container py-12 relative">
          <div>
            <h1 className="text-5xl font-bold text-white mb-2">
              Explore <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">Companies</span>
            </h1>
            <p className="text-blue-200 text-lg">Discover top companies hiring from SKIT • View packages • Read experiences</p>
          </div>
        </div>
      </div>

      <div className="container py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Filters Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              {/* Search Card */}
              <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-6">
                <h2 className="text-lg font-bold text-white mb-4">🔍 Search</h2>
                <form onSubmit={handleSearch}>
                  <input
                    type="text"
                    placeholder="Google, Microsoft..."
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    className="w-full px-4 py-2 bg-white/10 border border-white/20 text-white placeholder-blue-300 rounded-lg focus:outline-none focus:border-blue-400 mb-3 transition-all"
                  />
                  <button
                    type="submit"
                    className="w-full px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg font-semibold hover:shadow-lg hover:shadow-blue-500/50 transition-all"
                  >
                    Search
                  </button>
                </form>
              </div>

              {/* Filters Card */}
              <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-6">
                <h2 className="text-lg font-bold text-white mb-4">⚙️ Filters</h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-blue-200 font-medium mb-2 text-sm">Industry</label>
                    <select
                      value={filters.industry}
                      onChange={(e) => handleFilterChange('industry', e.target.value)}
                      className="w-full px-3 py-2 bg-white/10 border border-white/20 text-white rounded-lg focus:outline-none focus:border-blue-400 text-sm transition-all"
                    >
                      <option value="" className="bg-slate-900">All Industries</option>
                      <option value="Technology" className="bg-slate-900">Technology</option>
                      <option value="Finance" className="bg-slate-900">Finance</option>
                      <option value="Consulting" className="bg-slate-900">Consulting</option>
                      <option value="E-commerce" className="bg-slate-900">E-commerce</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-blue-200 font-medium mb-2 text-sm">Hiring Status</label>
                    <select
                      value={filters.hiringStatus}
                      onChange={(e) => handleFilterChange('hiringStatus', e.target.value)}
                      className="w-full px-3 py-2 bg-white/10 border border-white/20 text-white rounded-lg focus:outline-none focus:border-blue-400 text-sm transition-all"
                    >
                      <option value="" className="bg-slate-900">All Status</option>
                      <option value="OPEN" className="bg-slate-900">Open</option>
                      <option value="CLOSED" className="bg-slate-900">Closed</option>
                    </select>
                  </div>

                  <button
                    onClick={() => dispatch(setFilters({ search: '', industry: '', hiringStatus: '' }))}
                    className="w-full px-4 py-2 bg-white/10 text-blue-300 rounded-lg font-semibold hover:bg-white/20 border border-white/20 transition-all"
                  >
                    Clear Filters
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Companies Grid */}
          <div className="lg:col-span-3">
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="bg-white/10 rounded-2xl p-6 animate-pulse">
                    <div className="h-24 bg-white/10 rounded-lg"></div>
                  </div>
                ))}
              </div>
            ) : companies.length > 0 ? (
              <>
                <div className="mb-6">
                  <p className="text-blue-200">
                    Found <span className="text-white font-bold">{companies.length}</span> companies
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                  {companies.map((company) => (
                    <CompanyCard
                      key={company._id}
                      company={company}
                      onClick={() => navigate(`/companies/${company.slug}`)}
                    />
                  ))}
                </div>

                {/* Pagination */}
                {pagination.pages > 1 && (
                  <div className="flex justify-center gap-2 pt-8">
                    {Array.from({ length: Math.min(5, pagination.pages) }, (_, i) => i + 1).map((page) => (
                      <button
                        key={page}
                        className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                          page === pagination.page
                            ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg shadow-blue-500/50'
                            : 'bg-white/10 text-blue-200 border border-white/20 hover:bg-white/20'
                        }`}
                      >
                        {page}
                      </button>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-16">
                <p className="text-6xl mb-4">🔍</p>
                <p className="text-blue-200 text-lg">No companies found matching your filters</p>
                <button
                  onClick={() => dispatch(setFilters({ search: '', industry: '', hiringStatus: '' }))}
                  className="mt-4 px-6 py-2 bg-blue-500 text-white rounded-lg font-semibold hover:bg-blue-600"
                >
                  Clear Filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Companies;
