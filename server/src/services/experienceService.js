import { InterviewExperience, InterviewRound, Comment } from '../models/index.js';

class ExperienceService {
  async createExperience(userId, experienceData) {
    const experience = new InterviewExperience({
      ...experienceData,
      authorId: userId,
      status: 'DRAFT',
    });

    await experience.save();
    return experience;
  }

  async getExperiences(filters = {}) {
    const { page = 1, limit = 10, companyId, role, year, difficulty, status = 'PUBLISHED' } = filters;

    const query = { status };

    if (companyId) query.companyId = companyId;
    if (role) query.role = { $regex: role, $options: 'i' };
    if (year) query.year = year;
    if (difficulty) query.difficulty = difficulty;

    const skip = (page - 1) * limit;

    const experiences = await InterviewExperience.find(query)
      .sort({ qualityScore: -1, createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('authorId', 'name verificationLevel')
      .populate('rounds')
      .lean();

    const total = await InterviewExperience.countDocuments(query);

    return {
      data: experiences,
      pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / limit) },
    };
  }

  async getExperienceById(id) {
    return await InterviewExperience.findById(id)
      .populate('authorId', 'name verificationLevel')
      .populate('rounds')
      .lean();
  }

  async updateExperience(id, userId, updates) {
    const experience = await InterviewExperience.findById(id);

    if (!experience) throw new Error('Experience not found');
    if (experience.authorId.toString() !== userId) throw new Error('Unauthorized');

    // Create version history
    if (experience.rounds?.length > 0) {
      experience.versions = experience.versions || [];
      experience.versions.push({
        version: (experience.versions?.length || 0) + 1,
        createdAt: new Date(),
        changes: 'Updated',
      });
    }

    Object.assign(experience, updates);
    await experience.save();

    return experience;
  }

  async submitExperience(id, userId) {
    const experience = await InterviewExperience.findById(id);

    if (!experience) throw new Error('Experience not found');
    if (experience.authorId.toString() !== userId) throw new Error('Unauthorized');

    experience.status = 'SUBMITTED';
    await experience.save();

    return experience;
  }

  async approveExperience(id) {
    const experience = await InterviewExperience.findById(id);

    if (!experience) throw new Error('Experience not found');

    experience.status = 'PUBLISHED';
    experience.qualityScore = this.calculateQualityScore(experience);
    await experience.save();

    return experience;
  }

  async rejectExperience(id, reason) {
    const experience = await InterviewExperience.findById(id);

    if (!experience) throw new Error('Experience not found');

    experience.status = 'REJECTED';
    experience.rejectionReason = reason;
    await experience.save();

    return experience;
  }

  calculateQualityScore(experience) {
    let score = 0;

    // Completeness (40 points)
    if (experience.rounds?.length > 0) score += 20;
    if (experience.difficulty && experience.overallRating) score += 20;

    // Community votes (30 points)
    const totalVotes = (experience.helpfulVotes?.helpful || 0) + (experience.helpfulVotes?.notHelpful || 0);
    if (totalVotes > 0) {
      const helpfulPercentage = (experience.helpfulVotes?.helpful || 0) / totalVotes;
      score += helpfulPercentage * 30;
    }

    // Verification (20 points)
    if (experience.verificationLevel === 'PLACED_STUDENT') score += 20;
    else if (experience.verificationLevel === 'VERIFIED_STUDENT') score += 10;

    // Recency boost (10 points)
    const daysOld = (Date.now() - experience.createdAt) / (1000 * 60 * 60 * 24);
    if (daysOld < 7) score += 10;
    else if (daysOld < 30) score += 5;

    return Math.min(100, Math.round(score));
  }

  async addComment(experienceId, userId, text) {
    const experience = await InterviewExperience.findById(experienceId);

    if (!experience) throw new Error('Experience not found');

    const comment = new Comment({
      experienceId,
      authorId: userId,
      text,
    });

    await comment.save();

    return comment;
  }

  async getComments(experienceId, filters = {}) {
    const { page = 1, limit = 10 } = filters;
    const skip = (page - 1) * limit;

    const comments = await Comment.find({ experienceId, status: 'VISIBLE' })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('authorId', 'name verificationLevel')
      .lean();

    const total = await Comment.countDocuments({ experienceId, status: 'VISIBLE' });

    return {
      data: comments,
      pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / limit) },
    };
  }

  async voteOnExperience(experienceId, voteType) {
    const experience = await InterviewExperience.findById(experienceId);

    if (!experience) throw new Error('Experience not found');

    experience.helpfulVotes = experience.helpfulVotes || {};
    experience.helpfulVotes[voteType] = (experience.helpfulVotes[voteType] || 0) + 1;

    experience.qualityScore = this.calculateQualityScore(experience);
    await experience.save();

    return experience;
  }
}

export default new ExperienceService();
