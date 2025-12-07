chrome.action.onClicked.addListener((tab) => {
  let platform;
  let getDetails;

  if (tab.url.startsWith("https://leetcode.com/problems/")) {
    platform = "LeetCode";
    getDetails = getLeetCodeProblemDetails;
  } else if (tab.url.startsWith("https://codeforces.com/")) {
    // platform = "Codeforces";
    // getDetails = getCodeforcesProblemDetails;
    console.log("Codeforces URL detected, but not implemented yet.");
    return;
  } else if (tab.url.startsWith("https://cses.fi/")) {
    platform = "CSES";
    getDetails = getCSESProblemDetails;
    console.log("CSES URL detected, but not implemented yet.");
    return;
  } else {
    return;
  }

  chrome.scripting.executeScript({
    target: { tabId: tab.id },
    function: getDetails,
  }, (injectionResults) => {
    if (chrome.runtime.lastError) {
      console.error(chrome.runtime.lastError);
      return;
    }
    for (const frameResult of injectionResults) {
      if (frameResult.result) {
        const { title, url } = frameResult.result;
        const timestamp = new Date().toISOString();

        const data = {
          platform,
          title,
          url,
          timestamp
        };

        fetch("http://localhost:5000/api/problems", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(data),
        })
        .then(response => {
          if (!response.ok) {
            throw new Error('Network response was not ok');
          }
          return response.json();
        })
        .then(data => {
          console.log("Success:", data);
          chrome.notifications.create({
            type: 'basic',
            iconUrl: 'icon.png',
            title: 'GrindLog Submit',
            message: 'Problem added successfully!'
          });
        })
        .catch(error => console.error("Error:", error));
      }
    }
  });
});

function getLeetCodeProblemDetails() {
  const titleElement = document.querySelector('div.text-title-large a');
  if (titleElement) {
    const title = titleElement.innerText;
    const url = titleElement.href;
    return { title, url };
  }
  return null;
}