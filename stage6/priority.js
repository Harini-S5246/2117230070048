// Weight mapping for priority
const weightMap = {
  Placement: 3,
  Result: 2,
  Event: 1
};

// Priority calculation (weight + recency)
function getPriority(notification) {
  const weight = weightMap[notification.Type] || 0;
  const timeScore = new Date(notification.Timestamp).getTime();
  return weight * 1e13 + timeScore; // weight dominates, then time
}

// Get top 10 notifications
function getTop10(notifications) {
  return notifications
    .sort((a, b) => getPriority(b) - getPriority(a))
    .slice(0, 10);
}

// Sample fallback data (used if API fails)
const sampleData = [
  { Type: "Placement", Message: "Company hiring", Timestamp: "2026-04-22 17:51:18" },
  { Type: "Result", Message: "Mid sem results", Timestamp: "2026-04-22 17:51:30" },
  { Type: "Event", Message: "Tech fest", Timestamp: "2026-04-22 17:50:06" },
  { Type: "Placement", Message: "Startup hiring", Timestamp: "2026-04-22 17:49:42" },
  { Type: "Result", Message: "Project review", Timestamp: "2026-04-22 17:50:18" }
];

async function main() {
  try {
    const res = await fetch('http://20.207.122.201/evaluation-service/notifications');
    const data = await res.json();

    console.log("API Response:", data);

    // Use API data if available, otherwise fallback
    const notifications = data.notifications || sampleData;

    if (!notifications || notifications.length === 0) {
      console.log("No notifications available.");
      return;
    }

    const top10 = getTop10(notifications);

    console.log("\nTop 10 Priority Notifications:\n");
    top10.forEach((n, index) => {
      console.log(
        `${index + 1}. ${n.Type} | ${n.Message} | ${n.Timestamp}`
      );
    });

  } catch (error) {
    console.log("API failed. Using sample data...\n");

    const top10 = getTop10(sampleData);

    top10.forEach((n, index) => {
      console.log(
        `${index + 1}. ${n.Type} | ${n.Message} | ${n.Timestamp}`
      );
    });
  }
}

main();