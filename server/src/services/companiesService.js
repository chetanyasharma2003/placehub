import { Company, PlacementDrive } from '../models/index.js';

class CompaniesService {
  async getAllCompanies(filters = {}) {
    const { page = 1, limit = 20, search, industry, hiringStatus, sort = '-updatedAt' } = filters;

    const query = {};

    if (search) {
      query.$or = [{ name: { $regex: search, $options: 'i' } }, { aliases: { $regex: search, $options: 'i' } }];
    }

    if (industry) {
      query.industry = industry;
    }

    if (hiringStatus) {
      query.hiringStatus = hiringStatus;
    }

    const skip = (page - 1) * limit;

    const companies = await Company.find(query)
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    const total = await Company.countDocuments(query);

    return {
      data: companies,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async getCompanyById(id) {
    return await Company.findById(id).lean();
  }

  async getCompanyBySlug(slug) {
    return await Company.findOne({ slug }).lean();
  }

  async createCompany(companyData) {
    const company = new Company(companyData);
    await company.save();
    return company.toObject();
  }

  async updateCompany(id, updates) {
    const company = await Company.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    }).lean();

    return company;
  }

  async deleteCompany(id) {
    await Company.findByIdAndDelete(id);
  }

  async getUpcomingDrives(filters = {}) {
    const { page = 1, limit = 20, branch, graduationYear, cgpa } = filters;

    const now = new Date();
    const query = {
      registrationDeadline: { $gt: now },
      status: 'REGISTRATION_OPEN',
    };

    if (branch) {
      query['eligibility.allowedBranches'] = branch;
    }

    if (graduationYear) {
      query['eligibility.allowedGraduationYears'] = graduationYear;
    }

    if (cgpa) {
      query['eligibility.minCGPA'] = { $lte: cgpa };
    }

    const skip = (page - 1) * limit;

    const drives = await PlacementDrive.find(query)
      .sort({ registrationDeadline: 1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('companyId', 'name slug logoUrl industry')
      .lean();

    const total = await PlacementDrive.countDocuments(query);

    return {
      data: drives,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async getCompanyStatistics(companyId) {
    const company = await Company.findById(companyId).select('stats').lean();
    return company?.stats || { avgPackage: 0, highestPackage: 0, yearWiseHiring: [] };
  }

  async getCompanyDrives(companyId, filters = {}) {
    const { page = 1, limit = 10 } = filters;
    const skip = (page - 1) * limit;

    const drives = await PlacementDrive.find({ companyId })
      .sort({ registrationDeadline: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    const total = await PlacementDrive.countDocuments({ companyId });

    return {
      data: drives,
      pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / limit) },
    };
  }

  async searchCompanies(query, limit = 10) {
    const companies = await Company.find({
      $or: [{ name: { $regex: query, $options: 'i' } }, { aliases: { $regex: query, $options: 'i' } }],
    })
      .limit(parseInt(limit))
      .lean();

    return companies;
  }
}

export default new CompaniesService();
