import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getCompanies } from '../api/companies.js';
import { setCompanies, setFilters, setLoading } from '../store/companiesSlice.js';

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

  const handlePageChange = (newPage) => {
    window.scrollTo(0, 0);
    // Update pagination would go here
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="container py-8">
          <h1 className="text-3xl font-bold text-gray-800">Companies</h1>
          <p className="text-gray-600 mt-2">Find companies and their hiring information</p>
        </div>
      </div>

      <div className="container py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Filters Sidebar */}
          <div className="lg:col-span-1">
            <div className="card p-6 sticky top-24">
              <h2 className="text-lg font-bold text-gray-800 mb-4">Filters</h2>

              <form onSubmit={handleSearch} className="mb-4">
                <input
                  type="text"
                  placeholder="Search companies..."
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 mb-2"
                />
                <button type="submit" className="w-full btn btn-primary text-sm">
                  Search
                </button>
              </form>

              <div className="space-y-4">
                <div>
                  <label className="block text-gray-700 font-medium mb-2 text-sm">Industry</label>
                  <select
                    value={filters.industry}
                    onChange={(e) => handleFilterChange('industry', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-sm"
                  >
                    <option value="">All Industries</option>
                    <option value="Technology">Technology</option>
                    <option value="Finance">Finance</option>
                    <option value="Healthcare">Healthcare</option>
                    <option value="Consulting">Consulting</option>
                    <option value="E-commerce">E-commerce</option>
                  </select>
                </div>

                <div>
                  <label className="block text-gray-700 font-medium mb-2 text-sm">Hiring Status</label>
                  <select
                    value={filters.hiringStatus}
                    onChange={(e) => handleFilterChange('hiringStatus', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-sm"
                  >
                    <option value="">All Status</option>
                    <option value="OPEN">Open</option>
                    <option value="CLOSED">Closed</option>
                    <option value="UPCOMING">Upcoming</option>
                  </select>
                </div>

                <button
                  onClick={() => dispatch(setFilters({ search: '', industry: '', hiringStatus: '' }))}
                  className="w-full btn btn-secondary text-sm"
                >
                  Clear Filters
                </button>
              </div>
            </div>
          </div>

          {/* Companies List */}
          <div className="lg:col-span-3">
            {loading ? (
              <div className="text-center text-gray-500 py-8">Loading...</div>
            ) : companies.length > 0 ? (
              <div className="space-y-4">
                {companies.map((company) => (
                  <div
                    key={company._id}
                    onClick={() => navigate(`/companies/${company.slug}`)}
                    className="card p-6 cursor-pointer hover:shadow-lg transition-shadow"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-800">{company.name}</h3>
                        <p className="text-gray-600 text-sm mt-1">{company.industry}</p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {company.technologies?.slice(0, 3).map((tech, idx) => (
                            <span
                              key={idx}
                              className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="text-right ml-4">
                        <p className="text-sm font-medium text-gray-600">Avg Package</p>
                        <p className="text-2xl font-bold text-green-600">
                          {company.stats?.avgPackage || 'N/A'} LPA
                        </p>
                        <span
                          className={`inline-block mt-2 text-xs font-semibold px-2 py-1 rounded ${
                            company.hiringStatus === 'OPEN'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}
                        >
                          {company.hiringStatus}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="card p-8 text-center text-gray-500">No companies found</div>
            )}

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="mt-8 flex justify-center gap-2">
                {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    onClick={() => handlePageChange(page)}
                    className={`px-4 py-2 rounded ${
                      page === pagination.page
                        ? 'bg-blue-600 text-white'
                        : 'bg-white text-gray-800 border border-gray-300 hover:bg-gray-100'
                    }`}
                  >
                    {page}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Companies;
