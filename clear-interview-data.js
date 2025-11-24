// Run this script in the browser console to completely clear all interview data

console.log('🧹 Clearing all interview data...');

// Remove all interview-related localStorage items
localStorage.removeItem('scheduledInterviews');
localStorage.removeItem('hasCleared2024');

// Clear any other potential cached data
const keysToRemove = [];
for (let i = 0; i < localStorage.length; i++) {
  const key = localStorage.key(i);
  if (key && (key.includes('interview') || key.includes('Interview') || key.includes('meeting'))) {
    keysToRemove.push(key);
  }
}

keysToRemove.forEach(key => {
  localStorage.removeItem(key);
  console.log(`Removed: ${key}`);
});

console.log('✅ All interview data cleared successfully!');
console.log('🔄 Please refresh the page to see the changes.');