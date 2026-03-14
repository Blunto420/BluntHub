const API_KEY = "AIzaSyDtWiTobVQ0Ylr3xPs5Zf8uPuOXMcwn27Q"; // Dein Key
const CHANNEL_ID = "UCOTZdP8P94h2LJuuryoM3bw"; // Deine Channel-ID
const MAX_RESULTS = 15;

const grid = document.getElementById("videoGrid");
const searchInput = document.getElementById("searchInput");

async function fetchVideos() {
  try {
    const res = await fetch(`https://www.googleapis.com/youtube/v3/search?key=${API_KEY}&channelId=${CHANNEL_ID}&part=snippet,id&order=date&maxResults=${MAX_RESULTS}`);
    const data = await res.json();

    const videoIds = data.items
      .filter(item => item.id.kind === "youtube#video")
      .map(item => item.id.videoId)
      .join(",");

    if(videoIds.length === 0){
      grid.innerHTML = "<p>Keine Videos gefunden.</p>";
      return;
    }

    const statsRes = await fetch(`https://www.googleapis.com/youtube/v3/videos?key=${API_KEY}&id=${videoIds}&part=statistics,liveStreamingDetails,snippet`);
    const statsData = await statsRes.json();

    const videos = statsData.items.map(item => ({
      id: item.id,
      title: item.snippet.title,
      views: item.statistics.viewCount ? formatViews(item.statistics.viewCount) : "",
      recommended: true,
      live: item.snippet.liveBroadcastContent === "live"
    }));

    renderVideos(videos);

  } catch (error) {
    console.error("Fehler beim Laden der Videos:", error);
    grid.innerHTML = "<p>Fehler beim Laden der Videos. Überprüfe API Key & Channel ID.</p>";
  }
}

function formatViews(num){
  num = parseInt(num);
  if(num >= 1000000) return (num/1000000).toFixed(1) + "M";
  if(num >= 1000) return (num/1000).toFixed(1) + "k";
  return num.toString();
}

function renderVideos(list){
  grid.innerHTML = "";

  list.forEach(v=>{
    const div = document.createElement("div");
    div.className = "video";

    const liveLabel = v.live ? "<span style='color:red;font-weight:bold;'>LIVE</span>" : "";
    const recLabel = v.recommended ? "⭐" : "";

    div.innerHTML = `
      <iframe 
        src="https://www.youtube.com/embed/${v.id}?controls=1&rel=0&modestbranding=1&playsinline=1" 
        frameborder="0" 
        allowfullscreen
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture">
      </iframe>
      <div class="video-title">${v.title} ${recLabel}</div>
      <div class="video-stats">${v.views} views ${liveLabel}</div>
    `;
    grid.appendChild(div);
  });
}

// Suche
searchInput.addEventListener("input", (e)=>{
  const filter = e.target.value.toLowerCase();
  const videos = Array.from(document.querySelectorAll(".video"));
  videos.forEach(v=>{
    const title = v.querySelector(".video-title").textContent.toLowerCase();
    v.style.display = title.includes(filter) ? "block" : "none";
  });
});

// Start
fetchVideos();