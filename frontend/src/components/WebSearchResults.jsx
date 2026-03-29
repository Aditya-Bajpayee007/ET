import React from "react";
import "./WebSearchResults.css";

const WebSearchResults = ({ results }) => {
  if (!results || results.length === 0) {
    return <p>No web search results found.</p>;
  }

  return (
    <div className="web-search-results">
      <h4>Web Search Results:</h4>
      <ul>
        {results.map((result, index) => (
          <li key={index}>
            <a href={result.link} target="_blank" rel="noopener noreferrer">
              {result.title}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default WebSearchResults;
