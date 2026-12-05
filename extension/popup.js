const SITES = {
  photo: [
    { name: 'Pexels', url: (q, o) => `https://www.pexels.com/search/${q}/?orientation=${o === 'horizontal' ? 'landscape' : 'portrait'}` },
    { name: 'Pixabay', url: (q, o) => `https://pixabay.com/images/search/${q}/?orientation=${o}` },
    { name: 'Unsplash', url: (q, o) => `https://unsplash.com/s/photos/${q}?orientation=${o === 'horizontal' ? 'landscape' : 'portrait'}` },
    { name: 'YouTube', url: (q, o) => `https://www.youtube.com/results?search_query=${q}+no+copyright` }
  ],
  video: [
    { name: 'Pexels', url: (q, o) => `https://www.pexels.com/search/videos/${q}/?orientation=${o === 'horizontal' ? 'landscape' : 'portrait'}` },
    { name: 'Pixabay', url: (q, o) => `https://pixabay.com/videos/search/${q}/` },
    { name: 'Coverr', url: (q, o) => `https://coverr.co/s?q=${q}` },
    { name: 'YouTube', url: (q, o) => `https://www.youtube.com/results?search_query=${q}+no+copyright` }
  ]
};

function updateSiteList() {
  const type = document.querySelector('input[name="type"]:checked').value;
  const names = SITES[type].map(s => s.name).join(', ');
  document.getElementById('siteList').textContent = `Sites: ${names}`;
}

document.querySelectorAll('input[name="type"]').forEach(radio => {
  radio.addEventListener('change', updateSiteList);
});

// Initial update
updateSiteList();

document.getElementById('searchForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  const keyword = document.getElementById('keyword').value.trim();
  if (!keyword) return;

  const type = document.querySelector('input[name="type"]:checked').value;
  const orientation = document.querySelector('input[name="orientation"]:checked').value;

  const encodedKeyword = encodeURIComponent(keyword);
  const targets = SITES[type];

  try {
    const tabIds = [];
    
    // Open all tabs
    for (const site of targets) {
      const url = site.url(encodedKeyword, orientation);
      const tab = await chrome.tabs.create({ url, active: false });
      tabIds.push(tab.id);
    }

    if (tabIds.length > 0) {
      // Group the opened tabs
      const groupId = await chrome.tabs.group({ tabIds });
      
      // Update group title and color based on type
      await chrome.tabGroups.update(groupId, {
        title: `${keyword} (${type})`,
        color: type === 'photo' ? 'blue' : 'purple'
      });
      
      // Focus on the first newly opened tab
      await chrome.tabs.update(tabIds[0], { active: true });
    }
  } catch (error) {
    console.error('Error grouping tabs:', error);
  }
});
