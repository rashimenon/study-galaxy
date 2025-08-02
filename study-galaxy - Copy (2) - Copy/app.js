// Minimal jQuery-like selectors for brevity
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

const starColor = 'rgba(220,180,255,0.85)';

window.addEventListener('DOMContentLoaded', () => {
  // Starfield generation - 130 stars as divs with random positions, size, opacity
  const starfield = $('#starfield');
  for (let j = 0; j < 2; j++) { // repeat twice for seamless loop
    for (let i = 0; i < 130; i++) {
      const s = document.createElement('div');
      s.className = 'star';
      const left = Math.random() * window.innerWidth + j * window.innerWidth;
      const top = Math.random() * window.innerHeight;
      s.style.left = `${left}px`;
      s.style.top = `${top}px`;
      s.style.background = starColor;
      const size = Math.random() * 1.2 + 1;
      s.style.width = `${size}px`;
      s.style.height = `${size}px`;
      s.style.opacity = (Math.random() * 0.7 + 0.3).toFixed(2);
      starfield.appendChild(s);
    }
  }

  // Menu and lock button references
  const menuBtn = $('#mainMenuBtn');
  const sideMenu = $('#sideMenu');
  const lockBtn = $('#lockBtn');
  const audio = $('#bgm');
  const knob = $('#volumeKnob');
  const resumeBtn = $('#resumeBtn');

  // Disable menu initially
  menuBtn.disabled = true;

  // Lock In button click: enable menu, play music
  lockBtn.addEventListener('click', () => {
    lockBtn.classList.add('active');
    menuBtn.disabled = false;

    audio.volume = knob.value;
    audio.play().catch(() => {});

    // Fade out lockBtn
    lockBtn.classList.add('fade-out');

    // Show "Back to the Real World" button after fade
    setTimeout(() => {
      let backBtn = document.getElementById('backToWorldBtn');
      if (!backBtn) {
        backBtn = document.createElement('button');
        backBtn.id = 'backToWorldBtn';
        backBtn.textContent = 'Back to the Real World';
        document.body.appendChild(backBtn);
        backBtn.addEventListener('click', () => {
          // Example: reload page or navigate
          window.location.reload();
        });
      }
      backBtn.classList.add('visible');
    }, 800); // match fade duration
  });

  // Menu toggle click, stop event propagation to prevent immediate closing
  menuBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    sideMenu.classList.toggle('hidden');
  });

  // Clicking outside sideMenu closes it
  document.body.addEventListener('click', () => {
    sideMenu.classList.add('hidden');
  });

  // Volume knob controls audio volume
  knob.addEventListener('input', () => {
    audio.volume = knob.value;
  });

  // Resume button to try play after user interaction if blocked
  resumeBtn.addEventListener('click', () => {
    audio
      .play()
      .then(() => {
        resumeBtn.style.display = 'none';
      })
      .catch(() => {
        alert('Playback failed. Please try interacting again.');
      });
  });

  // Menu navigation buttons - render features or placeholder
  $$('.nav-link').forEach((btn) => {
    btn.addEventListener('click', () => {
      const view = btn.dataset.view;

      if (view === 'pomodoro') {
        renderPomodoroTimer();
      } else if (view === 'music') {
        renderMusicPlayer();
      } else {
        $('#appContent').textContent = 'Loading feature: ' + btn.textContent + '...';
      }
      sideMenu.classList.add('hidden');
    });
  });
});

// Pomodoro Timer UI and logic
function renderPomodoroTimer() {
  const container = $('#appContent');
  container.innerHTML = `
    <h2>Pomodoro Timer</h2>
    <div id="timerDisplay" style="font-size: 3rem; margin: 20px 0;">25:00</div>
    <div style="display:flex; gap:12px; justify-content:center;">
      <button id="startPauseBtn" class="pomodoro-btn" title="Start or pause the timer">Start</button>
      <button id="resetBtn" class="pomodoro-btn" title="Reset the timer to 25:00">Reset</button>
    </div>
    <div id="cycleInfo" style="margin-top:10px;color:#c7a8ff;"></div>
  `;

  let workDuration = 25*60; // 25 minutes in seconds
  let breakDuration = 5*60; // 5 minutes in seconds
  let remaining = workDuration;
  let timerId = null;
  let isRunning = false;
  let isWork = true;
  let cycles = 0;

  const display = $('#timerDisplay');
  const startPauseBtn = $('#startPauseBtn');
  const resetBtn = $('#resetBtn');
  const cycleInfo = $('#cycleInfo');

  function updateDisplay(seconds) {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    display.textContent = `${m}:${s}`;
  }

  function updateCycleInfo() {
    if (cycles < 4) {
      cycleInfo.textContent = `Cycle: ${cycles + (isWork ? 1 : 0)} / 4`;
    } else {
      cycleInfo.textContent = '';
    }
  }

  function showLongBreakMessage() {
    container.innerHTML = `
      <h2 style="color:#c7a8ff;font-size:2.2rem;text-align:center;margin-top:2rem;">
        Your ONE OF A KIND!!<br>
        Take a long break as per your desire.
      </h2>
      <button id="restartPomodoro" class="btn btn--primary" style="margin-top:2rem;">Restart Pomodoro</button>
    `;
    $('#restartPomodoro').onclick = renderPomodoroTimer;
  }

  function tick() {
    if (remaining > 0) {
      remaining--;
      updateDisplay(remaining);
    } else {
      clearInterval(timerId);
      timerId = null;
      isRunning = false;
      startPauseBtn.textContent = 'Start';

      if (isWork) {
        cycles++;
        if (cycles >= 4) {
          showLongBreakMessage();
          return;
        }
        // Switch to break
        isWork = false;
        remaining = breakDuration;
        updateDisplay(remaining);
        cycleInfo.textContent = `Break time! Cycle: ${cycles} / 4`;
        setTimeout(() => {
          startPauseBtn.disabled = false;
          startPauseBtn.textContent = 'Start Break';
        }, 500);
      } else {
        // Switch to work
        isWork = true;
        remaining = workDuration;
        updateDisplay(remaining);
        updateCycleInfo();
        setTimeout(() => {
          startPauseBtn.disabled = false;
          startPauseBtn.textContent = 'Start Work';
        }, 500);
      }
    }
  }

  startPauseBtn.addEventListener('click', () => {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
      isRunning = false;
      startPauseBtn.textContent = 'Start';
    } else {
      timerId = setInterval(tick, 1000);
      isRunning = true;
      startPauseBtn.textContent = 'Pause';
      startPauseBtn.disabled = false;
    }
  });

  resetBtn.addEventListener('click', () => {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
    isRunning = false;
    isWork = true;
    cycles = 0;
    remaining = workDuration;
    updateDisplay(remaining);
    startPauseBtn.textContent = 'Start';
    startPauseBtn.disabled = false;
    updateCycleInfo();
  });

  updateDisplay(remaining);
  updateCycleInfo();
}

function renderMusicPlayer() {
  const container = $('#appContent');
  container.innerHTML = `
    <h2>Music Player</h2>
    <div id="musicPlayer" style="margin:32px 0; display:flex; flex-direction:column; align-items:center;">
      <div style="display:flex; align-items:center; gap:20px;">
        <button id="prevTrack" title="Previous">&#9198;</button>
        <button id="playPause" title="Play/Pause">&#9654;</button>
        <button id="nextTrack" title="Next">&#9197;</button>
        <button id="shuffleBtn" title="Shuffle Playlist">&#128256;</button>
      </div>
      <div id="trackInfo" style="margin:18px 0 6px 0; color:#c7a8ff; font-size:1.08rem;"></div>
      <input type="range" id="seekBar" min="0" max="100" value="0" style="width:260px;"/>
      <div style="margin-top:4px;">
        <span id="currentTime">0:00</span> / <span id="duration">0:00</span>
      </div>
      <div style="margin-top:12px; color:#aaa; font-size:0.98rem;">
        Adjust volume with the main slider (bottom left).
      </div>
    </div>
  `;

  // Manually list your songs here:
  const playlist = [
    { name: "Memories of Spring", artist: "Tokyo Music Walker", src: "assets/Memories.mp3" },
    { name: "New Beginnings", artist: "Tokyo Music Walker", src: "assets/New.mp3" },
    { name: "Late at Night", artist: "Sakura Girl", src: "assets/Sakura.mp3" }
    // Add more songs here by adding objects with name, artist, and src paths
  ];

  let current = 0;
  let shuffled = false;
  let shuffleOrder = [...playlist.keys()];

  const audio = new Audio(playlist[current].src);

  // Sync volume with main volume knob on page
  const globalVolumeKnob = $('#volumeKnob');
  audio.volume = globalVolumeKnob.value;
  globalVolumeKnob.addEventListener('input', () => {
    audio.volume = globalVolumeKnob.value;
  });

  // Element selectors
  const playPauseBtn = $('#playPause');
  const prevBtn = $('#prevTrack');
  const nextBtn = $('#nextTrack');
  const shuffleBtn = $('#shuffleBtn');
  const trackInfo = $('#trackInfo');
  const seekBar = $('#seekBar');
  const currentTime = $('#currentTime');
  const duration = $('#duration');

  function updateTrackInfo() {
    const idx = shuffled ? shuffleOrder[current] : current;
    trackInfo.textContent = `${playlist[idx].name} — ${playlist[idx].artist}`;
  }

  function loadTrack(idx) {
    audio.pause();
    const trackIdx = shuffled ? shuffleOrder[idx] : idx;
    audio.src = playlist[trackIdx].src;
    audio.currentTime = 0;
    seekBar.value = 0;
    playPauseBtn.innerHTML = '▶️';
    updateTrackInfo();
  }

  function playTrack() {
    audio.play();
    playPauseBtn.innerHTML = '⏸️';
  }

  // Play/Pause toggle
  playPauseBtn.onclick = function() {
    if (audio.paused) {
      playTrack();
    } else {
      audio.pause();
      playPauseBtn.innerHTML = '▶️';
    }
  };

  // Next track button
  nextBtn.onclick = function() {
    current = (current + 1) % playlist.length;
    loadTrack(current);
    playTrack();
  };

  // Previous track button
  prevBtn.onclick = function() {
    current = (current - 1 + playlist.length) % playlist.length;
    loadTrack(current);
    playTrack();
  };

  // Shuffle toggle
  shuffleBtn.onclick = function() {
    shuffled = !shuffled;
    shuffleBtn.classList.toggle('active', shuffled);
    if (shuffled) {
      // Fisher-Yates shuffle algorithm
      shuffleOrder = Array.from(playlist.keys());
      for (let i = shuffleOrder.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffleOrder[i], shuffleOrder[j]] = [shuffleOrder[j], shuffleOrder[i]];
      }
      current = 0;
    } else {
      shuffleOrder = Array.from(playlist.keys());
      current = 0;
    }
    loadTrack(current);
    playTrack();
  };

  // Update seek bar max duration when metadata loads
  audio.addEventListener('loadedmetadata', () => {
    seekBar.max = Math.floor(audio.duration);
    duration.textContent = formatTime(audio.duration);
  });

  // Update seek bar position as audio plays
  audio.addEventListener('timeupdate', () => {
    seekBar.value = Math.floor(audio.currentTime);
    currentTime.textContent = formatTime(audio.currentTime);
  });

  // Seek on input change
  seekBar.oninput = function() {
    audio.currentTime = seekBar.value;
  };

  // Auto-play next track when current ends
  audio.addEventListener('ended', () => {
    nextBtn.click();
  });

  // Clean up if user navigates away
  container.oncleanup = function() {
    audio.pause();
    audio.src = "";
  };

  // Format seconds to MM:SS
  function formatTime(s) {
    s = Math.floor(s);
    const m = Math.floor(s / 60);
    const sec = (s % 60).toString().padStart(2, '0');
    return `${m}:${sec}`;
  }

  // Initial track info update
  updateTrackInfo();
}
