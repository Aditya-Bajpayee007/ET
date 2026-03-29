import React from "react";

const ClickableMessage = ({ content }) => {
  // Regex to find URLs
  const urlRegex = /(https?:\/\/[^\s,]+)/g;
  const urls = content.match(urlRegex) || [];

  // Find the index of the first URL to separate the introductory text
  const firstUrlIndex = urls.length > 0 ? content.indexOf(urls[0]) : -1;

  // Get the text before the first URL, or the whole content if no URLs are found
  const textBefore =
    firstUrlIndex !== -1 ? content.substring(0, firstUrlIndex) : content;

  return (
    <div className="leading-relaxed whitespace-pre-wrap">
      {textBefore}
      {urls.map((url, index) => {
        // Clean the URL for the href, removing trailing punctuation
        const cleanUrl = url.replace(/[.,!?;:]$/, "");
        return (
          <div key={index} style={{ marginTop: "8px" }}>
            <a
              href={cleanUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:underline"
            >
              {url}
            </a>
          </div>
        );
      })}
    </div>
  );
};

export default ClickableMessage;
