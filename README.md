# GrindLog Submit Extension

[![CI](https://github.com/G-aUr-aV/GrindLog-Submit/actions/workflows/ci.yml/badge.svg)](https://github.com/G-aUr-aV/GrindLog-Submit/actions/workflows/ci.yml)

**GrindLog Submit** is a Chrome extension designed to streamline the process of tracking your competitive programming progress. It allows you to submit problem data from LeetCode directly to your local GrindLog server with a single click.

## Features

*   **One-Click Submission:** Easily send problem details (title, URL, platform) to your GrindLog database.
*   **LeetCode Support:** Currently supports submitting problems from LeetCode.
*   **Instant Feedback:** Receive desktop notifications upon successful submission.

## Prerequisites

Before using this extension, ensure you have the [GrindLog backend server](https://github.com/G-aUr-aV/GrindLog) running locally:

*   **Server URL:** `http://localhost:5000`
*   **Endpoint:** `/api/problems` (POST)
*   **Payload Format:**
    ```json
    {
      "platform": "LeetCode",
      "title": "Problem Title",
      "url": "https://leetcode.com/problems/problem-slug/",
      "timestamp": "ISO-8601 Timestamp"
    }
    ```

## Installation

Since this extension is not yet published on the Chrome Web Store, you need to install it manually:

1.  **Clone or Download** this repository to your local machine.
2.  Open Google Chrome (or Edge/Brave) and navigate to `chrome://extensions`.
3.  Enable **Developer mode** in the top right corner.
4.  Click **Load unpacked**.
5.  Select the directory containing the extension files (where `manifest.json` is located).

## Usage

1.  Navigate to any LeetCode problem page (e.g., `https://leetcode.com/problems/two-sum/`).
2.  Click the **GrindLog Submit** icon in your browser toolbar.
3. Chrome reports whether GrindLog accepted the submission.

## Verification

Run `node --test` with Node.js 24. The tests use a simulated Chrome API and a synthetic LeetCode problem. To verify the browser integration, load the extension, start GrindLog, and submit a LeetCode problem from Chrome.
