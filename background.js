const endpoint = "http://localhost:5000/api/problems";

chrome.action.onClicked.addListener(async (tab) => {
  if (!tab.url?.startsWith("https://leetcode.com/problems/") || tab.id === undefined) {
    return;
  }

  try {
    const [frame] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: getLeetCodeProblemDetails,
    });

    if (!frame?.result) {
      notify("Could not read this problem. Wait for the page to load and try again.");
      return;
    }

    const { title, url } = frame.result;
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        platform: "LeetCode",
        title,
        url,
        timestamp: new Date().toISOString(),
      }),
    });
    if (!response.ok) {
      throw new Error("GrindLog rejected the submission");
    }

    notify("Problem added successfully.");
  } catch {
    notify("Could not submit the problem. Check that GrindLog is running on port 5000.");
  }
});

function notify(message) {
  chrome.notifications.create({
    type: "basic",
    iconUrl: "icon.png",
    title: "GrindLog Submit",
    message,
  });
}

function getLeetCodeProblemDetails() {
  const titleElement = document.querySelector("div.text-title-large a");
  const title = titleElement?.innerText.trim();
  return title ? { title, url: titleElement.href } : null;
}
