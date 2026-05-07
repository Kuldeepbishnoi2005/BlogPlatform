import React, { useState, useEffect } from 'react';
import { commentAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import './Comments.css';

const CommentSection = ({ postId }) => {
  const { user, isAuthenticated } = useAuth();
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editContent, setEditContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchComments();
  }, [postId]);

  const fetchComments = async () => {
    try {
      const response = await commentAPI.getComments(postId);
      setComments(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch comments:', error);
      setLoading(false);
    }
  };

  const handleSubmitComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setSubmitting(true);
    try {
      const response = await commentAPI.createComment({
        content: newComment,
        postId,
      });
      setComments([response.data, ...comments]);
      setNewComment('');
    } catch (error) {
      alert('Failed to post comment');
    }
    setSubmitting(false);
  };

  const handleEdit = (comment) => {
    setEditingId(comment._id);
    setEditContent(comment.content);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditContent('');
  };

  const handleUpdateComment = async (id) => {
    if (!editContent.trim()) return;

    try {
      const response = await commentAPI.updateComment(id, { content: editContent });
      setComments(comments.map(comment => 
        comment._id === id ? response.data : comment
      ));
      setEditingId(null);
      setEditContent('');
    } catch (error) {
      alert('Failed to update comment');
    }
  };

  const handleDeleteComment = async (id) => {
    if (!window.confirm('Are you sure you want to delete this comment?')) return;

    try {
      await commentAPI.deleteComment(id);
      setComments(comments.filter(comment => comment._id !== id));
    } catch (error) {
      alert('Failed to delete comment');
    }
  };

  const formatDate = (dateString) => {
    const now = new Date();
    const commentDate = new Date(dateString);
    const diffMs = now - commentDate;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    
    return commentDate.toLocaleDateString();
  };

  return (
    <div className="comments-section">
      <h3>Comments ({comments.length})</h3>

      {isAuthenticated ? (
        <form onSubmit={handleSubmitComment} className="comment-form">
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Write a comment..."
            rows="3"
            required
          />
          <button type="submit" disabled={submitting}>
            {submitting ? 'Posting...' : 'Post Comment'}
          </button>
        </form>
      ) : (
        <div className="login-prompt">
          Please login to comment
        </div>
      )}

      <div className="comments-list">
        {loading ? (
          <p className="loading-comments">Loading comments...</p>
        ) : comments.length === 0 ? (
          <p className="no-comments">No comments yet. Be the first to comment!</p>
        ) : (
          comments.map((comment) => (
            <div key={comment._id} className="comment">
              <div className="comment-header">
                <div className="comment-author-info">
                  <img 
                    src={comment.author.avatar} 
                    alt={comment.author.username}
                    className="comment-avatar"
                  />
                  <div>
                    <strong>{comment.author.username}</strong>
                    <span className="comment-date">{formatDate(comment.createdAt)}</span>
                  </div>
                </div>

                {user && comment.author._id === user.id && (
                  <div className="comment-actions">
                    {editingId === comment._id ? (
                      <>
                        <button onClick={() => handleUpdateComment(comment._id)} className="save-btn">
                          Save
                        </button>
                        <button onClick={handleCancelEdit} className="cancel-btn">
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button onClick={() => handleEdit(comment)} className="edit-btn">
                          Edit
                        </button>
                        <button onClick={() => handleDeleteComment(comment._id)} className="delete-btn">
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>

              <div className="comment-content">
                {editingId === comment._id ? (
                  <textarea
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    rows="3"
                  />
                ) : (
                  <p>{comment.content}</p>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default CommentSection;