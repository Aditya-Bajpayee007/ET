import React, { useEffect, useState } from "react";
import {
  Search,
  Calendar,
  ExternalLink,
  Leaf,
  TrendingUp,
  Clock,
  Filter,
  RefreshCw,
} from "lucide-react";
import "./FarmersNews.css";

const API_KEY = "16b239f76d74eb1a24762b80feb1daf4";
const API_URL = `https://gnews.io/api/v4/search?q=agriculture&lang=en&country=in&max=20&token=${API_KEY}`;

export default function FarmersNews() {
  const [news, setNews] = useState([]);
  const [filteredNews, setFilteredNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("date");
  const [refreshing, setRefreshing] = useState(false);

  const categories = [
    { id: "all", label: "All News", icon: "📰" },
    { id: "crops", label: "Crops", icon: "🌾" },
    { id: "technology", label: "Agri-Tech", icon: "🚜" },
    { id: "market", label: "Market", icon: "📈" },
  ];

  const fetchNews = async () => {
    try {
      setLoading(true);
      const response = await fetch(API_URL);
      const data = await response.json();
      setNews(data.articles || []);
      setFilteredNews(data.articles || []);
      setLoading(false);
    } catch (err) {
      setError("Failed to fetch news. Please try again later.");
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNews();
  }, []);

  useEffect(() => {
    let filtered = news;

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(
        (article) =>
          article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          article.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by category
    if (selectedCategory !== "all") {
      filtered = filtered.filter((article) => {
        const title = article.title.toLowerCase();
        const description = article.description?.toLowerCase() || "";

        switch (selectedCategory) {
          case "crops":
            return (
              title.includes("crop") ||
              title.includes("farming") ||
              description.includes("crop")
            );
          case "technology":
            return (
              title.includes("tech") ||
              title.includes("digital") ||
              description.includes("technology")
            );
          case "market":
            return (
              title.includes("price") ||
              title.includes("market") ||
              description.includes("market")
            );
          case "weather":
            return (
              title.includes("weather") ||
              title.includes("rain") ||
              description.includes("climate")
            );
          default:
            return true;
        }
      });
    }

    // Sort articles
    if (sortBy === "date") {
      filtered.sort(
        (a, b) => new Date(b.publishedAt) - new Date(a.publishedAt)
      );
    }

    setFilteredNews(filtered);
  }, [news, searchTerm, selectedCategory, sortBy]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchNews();
    setTimeout(() => setRefreshing(false), 500);
  };

  const getTimeAgo = (dateString) => {
    const now = new Date();
    const published = new Date(dateString);
    const diffInHours = Math.floor((now - published) / (1000 * 60 * 60));

    if (diffInHours < 1) return "Just now";
    if (diffInHours < 24) return `${diffInHours}h ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays}d ago`;
    return `${Math.floor(diffInDays / 7)}w ago`;
  };

  if (loading) {
    return (
      <div className="farmers-news-container">
        <div className="farmers-news-loading">
          <div className="loading-spinner">
            <Leaf className="animate-spin" size={32} />
          </div>
          <p>Loading latest agriculture news...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="farmers-news-container">
        <div className="farmers-news-error">
          <p>{error}</p>
          <button onClick={handleRefresh} className="retry-button">
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="farmers-news-container">
      {/* Header */}
      <div className="farmers-news-header">
        <div className="header-title">
          <Leaf className="header-icon" size={28} />
          <div>
            <h2>Farmers News</h2>
            <p className="header-subtitle">Real-time agriculture updates</p>
          </div>
        </div>
        <button
          onClick={handleRefresh}
          className={`refresh-button ${refreshing ? "refreshing" : ""}`}
          disabled={refreshing}
        >
          <RefreshCw size={16} />
        </button>
      </div>

      {/* Search and Filters */}
      <div className="farmers-news-controls">
        <div className="search-container">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            placeholder="Search agriculture news..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>

        <div className="filter-container">
          <div className="category-filters">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`category-button ${
                  selectedCategory === category.id ? "active" : ""
                }`}
              >
                <span className="category-icon">{category.icon}</span>
                {category.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* News Count */}
      <div className="news-count">
        <TrendingUp size={16} />
        <span>{filteredNews.length} articles found</span>
      </div>

      {/* News List */}
      {filteredNews.length === 0 ? (
        <div className="no-results">
          <Leaf size={48} className="no-results-icon" />
          <h3>No articles found</h3>
          <p>Try adjusting your search or filter criteria</p>
        </div>
      ) : (
        <ul className="farmers-news-list">
          {filteredNews.map((article, idx) => (
            <li key={idx} className="farmers-news-item">
              <div className="article-content">
                <div className="article-header">
                  <h3 className="article-title">{article.title}</h3>
                  <div className="article-meta">
                    <Clock size={14} />
                    <span className="farmers-news-date">
                      {getTimeAgo(article.publishedAt)}
                    </span>
                  </div>
                </div>
                <p className="article-description">{article.description}</p>
                <div className="article-footer">
                  <span className="article-source">
                    {article.source?.name || "Agriculture News"}
                  </span>
                  <a
                    href={article.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="read-more-link"
                  >
                    Read full article
                    <ExternalLink size={14} />
                  </a>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
