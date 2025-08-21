# Website Preview API

This is a Node.js Express API that fetches a webpage and extracts metadata, structured data, and other relevant information to help with SEO, social sharing, and analytics checks.

## Features

- Fetches a URL and parses its HTML content.
- Extracts **page information**:
  - Title
  - Description
  - H1
  - Word count (excluding scripts, styles, headers, footers, nav)
- Extracts **SEO metadata**:
  - Canonical URL
  - Robots tag
  - Keywords
  - Hreflang links
  - Meta refresh
- Extracts **social metadata**:
  - Open Graph tags
  - Twitter card tags
  - Images missing `alt` attributes
  - Videos
- Extracts **favicons**
- Extracts **JSON-LD / Schema.org structured data**
- Detects **tracking pixels** from popular services (Google Analytics, Facebook, LinkedIn, HubSpot, etc.)
- Returns a **summary of missing fields** for quick checks.

## Getting Started

### Prerequisites

- Node.js 18+  
- npm

### Installation

Clone this repository and install dependencies:

```bash
git clone <repo-url>
cd <repo-folder>
npm install
node index.js
```

### Test it in the terminal
curl "http://localhost:3001/api/preview?url=https://website.com"


### Example output
```json
{
  "site_url": "https://example.com",
  "page": {
    "title": "Example Domain",
    "description": "This domain is for use in illustrative examples in documents.",
    "h1": "Example Domain",
    "word_count": 50
  },
  "seo": {
    "canonical": "https://example.com/",
    "robots": "index, follow",
    "keywords": "",
    "hreflang": [],
    "meta_refresh": ""
  },
  "social": {
    "og": {
      "og:title": "Example Domain"
    },
    "twitter": {},
    "image_alt": [],
    "video": []
  },
  "favicon": [
    {
      "url": "/favicon.ico",
      "type": "",
      "sizes": ""
    }
  ],
  "schema_org": [],
  "structured_data_types": [],
  "tracking_pixels": ["google-analytics.com"],
  "missing": {
    "page": {
      "title": false,
      "description": false,
      "h1": false,
      "word_count": false
    },
    "seo": {
      "canonical": false,
      "robots": false,
      "meta_keywords": true,
      "hreflang": true,
      "meta_refresh": true
    },
    "social": {
      "og_tags": false,
      "twitter_tags": true,
      "images_without_alt": false,
      "videos": true
    },
    "favicons": false,
    "schema_org": true,
    "structured_data_types": true,
    "tracking_pixels": false
  }
}
