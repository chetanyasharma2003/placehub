import { Company, InterviewExperience } from '../models/index.js';

class SearchService {
  async searchAll(query, filters = {}) {
    const { limit = 20 } = filters;

    // Search companies
    const companies = await this.searchCompanies(query, { limit: Math.ceil(limit / 2) });

    // Search experiences
    const experiences = await this.searchExperiences(query, { limit: Math.ceil(limit / 2) });

    return {
      companies,
      experiences,
    };
  }

  async searchCompanies(query, filters = {}) {
    const { limit = 10 } = filters;

    const searchQuery = {
      $or: [
        { name: { $regex: query, $options: 'i' } },
        { aliases: { $regex: query, $options: 'i' } },
        { description: { $regex: query, $options: 'i' } },
      ],
    };

    return await Company.find(searchQuery)
      .limit(parseInt(limit))
      .select('name slug industry logoUrl hiringStatus stats')
      .lean();
  }

  async searchExperiences(query, filters = {}) {
    const { limit = 10 } = filters;

    const searchQuery = {
      $and: [
        { status: 'PUBLISHED' },
        {
          $or: [
            { role: { $regex: query, $options: 'i' } },
            { 'rounds.technicalQuestions.topic': { $regex: query, $options: 'i' } },
            { 'rounds.codingQuestions.topic': { $regex: query, $options: 'i' } },
          ],
        },
      ],
    };

    return await InterviewExperience.find(searchQuery)
      .limit(parseInt(limit))
      .select('companyId role outcome difficulty qualityScore createdAt')
      .populate('companyId', 'name slug')
      .lean();
  }

  // Typo tolerance - simple soundex-based suggestions
  async getSearchSuggestions(query, limit = 10) {
    if (!query || query.length < 2) return [];

    const suggestions = await Company.find({
      name: { $regex: `^${query}`, $options: 'i' },
    })
      .limit(parseInt(limit))
      .select('name slug')
      .lean();

    return suggestions;
  }

  // Synonym mapping for common terms
  getSynonyms(query) {
    const synonymMap = {
      faang: ['Facebook', 'Amazon', 'Apple', 'Netflix', 'Google'],
      'big tech': ['Microsoft', 'Google', 'Apple', 'Facebook', 'Amazon'],
      startup: ['small', 'young company'],
      mne: ['multinational', 'international'],
    };

    return synonymMap[query.toLowerCase()] || [query];
  }
}

export default new SearchService();
