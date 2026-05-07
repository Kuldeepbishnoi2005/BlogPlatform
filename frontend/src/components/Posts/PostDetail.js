import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { postAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import CommentSection from '../Comments/CommentSection';
import './Posts.css';

const PostDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);

  useEffect(() => {
    fetchPost();
  }, [id]);

  const fetchPost = async () => {
    try {
      setLoading(true);
      const response = await postAPI.getPost(id);
      setPost(response.data);
      setLikesCount(response.data.likes?.length || 0);
      if (user) {
        setLiked(response.data.likes?.includes(user.id));
      }
      setLoading(false);
    } catch (err) {
      setError('Failed to load post');
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this post?')) {
      try {
        await postAPI.deletePost(id);
        navigate('/');
      } catch (err) {
        alert('Failed to delete post');
      }
    }
  };

  const handleLike = async () => {
    if (!isAuthenticated) {
      alert('Please login to like posts');
      return;
    }

    try {
      const response = await postAPI.likePost(id);
      setLiked(response.data.liked);
      setLikesCount(response.data.likes);
    } catch (err) {
      alert('Failed to like post');
    }
  };

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  if (loading) {
    return <div className="loading">Loading post...</div>;
  }

  if (error || !post) {
    return <div className="error-message">{error || 'Post not found'}</div>;
  }

  const isAuthor = user && post.author._id === user.id;

  return (
    <div className="post-detail-container">
      <div className="post-detail">
        {post.image && (
          <div className="post-detail-image">
            <img src={post.image} alt={post.title} />
          </div>
        )}

        <h1 className="post-title">{post.title}</h1>

        <div className="post-detail-meta">
          <div className="author-info">
            <img 
              src={post.author.avatar} 
              alt={post.author.username}
              className="author-avatar"
            />
            <div>
              <strong>{post.author.username}</strong>
              {post.author.bio && <p className="author-bio">{post.author.bio}</p>}
            </div>
          </div>

          <div className="post-stats">
            <span>📅 {formatDate(post.createdAt)}</span>
            {post.createdAt !== post.updatedAt && (
              <span className="edited-tag">(edited)</span>
            )}
          </div>
        </div>

        {post.tags && post.tags.length > 0 && (
          <div className="post-tags">
            {post.tags.map((tag, index) => (
              <span key={index} className="tag">
                #{tag}
              </span>
            ))}
          </div>
        )}

        <div className="post-detail-content">
          {post.content.split('\n').map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>

        <div className="post-actions">
          <button 
            onClick={handleLike} 
            className={`like-button ${liked ? 'liked' : ''}`}
          >
            {liked ? '❤️' : '🤍'} {likesCount} {likesCount === 1 ? 'Like' : 'Likes'}
          </button>

          {isAuthor && (
            <div className="author-actions">
              <Link to={`/edit-post/${post._id}`} className="edit-button">
                ✏️ Edit
              </Link>
              <button onClick={handleDelete} className="delete-button">
                🗑️ Delete
              </button>
            </div>
          )}
        </div>
      </div>

      <CommentSection postId={id} />
    </div>
  );
};

export default PostDetail;