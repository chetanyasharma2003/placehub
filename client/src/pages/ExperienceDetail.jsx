import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getExperienceById, getComments, addComment, voteOnExperience } from '../api/experiences.js';

const ExperienceDetail = () => {
  const { id } = useParams();
  const [experience, setExperience] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [votedType, setVotedType] = useState(null);

  useEffect(() => {
    loadExperience();
  }, [id]);

  const loadExperience = async () => {
    try {
      setLoading(true);
      const exp = await getExperienceById(id);
      setExperience(exp);

      const commentsResult = await getComments(id, { page: 1, limit: 20 });
      setComments(commentsResult.data);
    } catch (error) {
      console.error('Error loading experience:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleVote = async (voteType) => {
    try {
      await voteOnExperience(id, voteType);
      setVotedType(voteType);
      loadExperience();
    } catch (error) {
      alert('Error voting: ' + error.message);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      await addComment(id, newComment);
      setNewComment('');
      loadExperience();
    } catch (error) {
      alert('Error adding comment: ' + error.message);
    }
  };

  if (loading) {
    return <div className="min-h-screen bg-gray-50 flex items-center justify-center">Loading...</div>;
  }

  if (!experience) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-800">Experience not found</h1>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
        <div className="container py-8">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-bold">{experience.companyId?.name}</h1>
              <p className="text-blue-100 mt-2">{experience.role}</p>
              <div className="mt-4 flex gap-4">
                <span className="text-sm bg-blue-700 px-3 py-1 rounded-full">
                  {experience.year}
                </span>
                <span className={`text-sm px-3 py-1 rounded-full ${
                  experience.outcome === 'SELECTED' ? 'bg-green-500' : 'bg-red-500'
                }`}>
                  {experience.outcome}
                </span>
                <span className="text-sm bg-blue-700 px-3 py-1 rounded-full">
                  ⭐ {experience.difficulty}/5 Difficulty
                </span>
              </div>
            </div>

            <div className="text-right">
              <p className="text-blue-100 text-sm">Verification</p>
              <p className="text-lg font-bold">{experience.verificationLevel}</p>
              <p className="text-blue-100 text-sm mt-2">{experience.views} views</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Author Info */}
            <div className="card p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-gray-800">{experience.authorId?.name}</h3>
                  <p className="text-sm text-gray-600">
                    Verification Level: <span className="font-medium text-blue-600">
                      {experience.authorId?.verificationLevel}
                    </span>
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600">Quality Score</p>
                  <p className="text-2xl font-bold text-blue-600">{experience.qualityScore}/100</p>
                </div>
              </div>
            </div>

            {/* Interview Rounds */}
            {experience.rounds && experience.rounds.length > 0 && (
              <div className="card p-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-6">Interview Rounds</h2>
                <div className="space-y-6">
                  {experience.rounds.map((round, idx) => (
                    <div key={round._id} className="border-l-4 border-blue-600 pl-4 pb-6 last:pb-0">
                      <h3 className="text-lg font-bold text-gray-800">
                        Round {idx + 1}: {round.type}
                      </h3>
                      <div className="mt-2 text-sm text-gray-600 space-y-1">
                        <p>⏱️ Duration: {round.duration}</p>
                        <p>📊 Difficulty: {round.difficulty}</p>
                        {round.topics && round.topics.length > 0 && (
                          <p>📚 Topics: {round.topics.join(', ')}</p>
                        )}
                      </div>

                      {/* Coding Questions */}
                      {round.codingQuestions && round.codingQuestions.length > 0 && (
                        <div className="mt-4">
                          <h4 className="font-medium text-gray-800 mb-2">Coding Questions</h4>
                          <div className="space-y-2">
                            {round.codingQuestions.map((q, qIdx) => (
                              <div key={qIdx} className="bg-gray-50 p-3 rounded text-sm">
                                <p className="font-medium text-gray-800">{q.title}</p>
                                <div className="text-gray-600">
                                  <span className="inline-block bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs mr-2">
                                    {q.difficulty}
                                  </span>
                                  <span className="inline-block bg-green-100 text-green-800 px-2 py-1 rounded text-xs">
                                    {q.solved ? '✓ Solved' : '✗ Not Solved'}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Technical Questions */}
                      {round.technicalQuestions && round.technicalQuestions.length > 0 && (
                        <div className="mt-4">
                          <h4 className="font-medium text-gray-800 mb-2">Technical Questions</h4>
                          <div className="space-y-2">
                            {round.technicalQuestions.map((q, qIdx) => (
                              <div key={qIdx} className="bg-gray-50 p-3 rounded text-sm">
                                <p className="font-medium text-gray-800">{q.question}</p>
                                <p className="text-gray-600 text-xs">{q.topic}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Feedback & Tips */}
            {experience.tips && experience.tips.length > 0 && (
              <div className="card p-6 bg-green-50 border-l-4 border-green-600">
                <h3 className="text-lg font-bold text-gray-800 mb-4">💡 Tips for Future Students</h3>
                <ul className="space-y-2">
                  {experience.tips.map((tip, idx) => (
                    <li key={idx} className="text-gray-700">• {tip}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Mistakes */}
            {experience.mistakes && experience.mistakes.length > 0 && (
              <div className="card p-6 bg-yellow-50 border-l-4 border-yellow-600">
                <h3 className="text-lg font-bold text-gray-800 mb-4">⚠️ Common Mistakes</h3>
                <ul className="space-y-2">
                  {experience.mistakes.map((mistake, idx) => (
                    <li key={idx} className="text-gray-700">• {mistake}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Comments Section */}
            <div className="card p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Comments ({comments.length})</h2>

              {/* Add Comment Form */}
              <form onSubmit={handleAddComment} className="mb-8">
                <textarea
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Share your thoughts or questions..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 resize-none"
                  rows="3"
                ></textarea>
                <button
                  type="submit"
                  disabled={!newComment.trim()}
                  className="mt-2 btn btn-primary disabled:opacity-50"
                >
                  Post Comment
                </button>
              </form>

              {/* Comments List */}
              <div className="space-y-4">
                {comments.length > 0 ? (
                  comments.map((comment) => (
                    <div key={comment._id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="font-bold text-gray-800">{comment.authorId?.name}</h4>
                          <p className="text-xs text-gray-500">
                            {new Date(comment.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                          {comment.authorId?.verificationLevel}
                        </span>
                      </div>
                      <p className="text-gray-700 mt-2">{comment.text}</p>
                      <button className="text-sm text-blue-600 hover:underline mt-2">
                        👍 Helpful ({comment.helpfulVotes || 0})
                      </button>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-gray-500 py-8">No comments yet. Be the first!</p>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-4">
            {/* Vote Card */}
            <div className="card p-6 sticky top-24">
              <h3 className="font-bold text-gray-800 mb-4">Was this helpful?</h3>
              <div className="space-y-2">
                <button
                  onClick={() => handleVote('helpful')}
                  className={`w-full py-2 px-4 rounded font-medium transition ${
                    votedType === 'helpful'
                      ? 'bg-green-600 text-white'
                      : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                  }`}
                >
                  👍 Helpful ({experience.helpfulVotes?.helpful || 0})
                </button>
                <button
                  onClick={() => handleVote('notHelpful')}
                  className={`w-full py-2 px-4 rounded font-medium transition ${
                    votedType === 'notHelpful'
                      ? 'bg-red-600 text-white'
                      : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                  }`}
                >
                  👎 Not Helpful ({experience.helpfulVotes?.notHelpful || 0})
                </button>
                <button
                  onClick={() => handleVote('appreciated')}
                  className={`w-full py-2 px-4 rounded font-medium transition ${
                    votedType === 'appreciated'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                  }`}
                >
                  ❤️ Appreciated ({experience.helpfulVotes?.appreciated || 0})
                </button>
              </div>

              {/* Stats */}
              <div className="mt-6 pt-6 border-t border-gray-200 space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Overall Rating</span>
                  <span className="font-bold text-gray-800">{experience.overallRating}/5 ⭐</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">CTC</span>
                  <span className="font-bold text-green-600">
                    {experience.ctc ? `${experience.ctc} LPA` : 'N/A'}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Hiring Type</span>
                  <span className="font-bold text-gray-800">{experience.hiringType}</span>
                </div>
              </div>
            </div>

            {/* Related Experiences */}
            <div className="card p-6">
              <h3 className="font-bold text-gray-800 mb-4">Other {experience.companyId?.name} Experiences</h3>
              <p className="text-sm text-gray-600">More experiences from this company coming soon...</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExperienceDetail;
