const reopenDate = new Date('2036-01-01T00:00:00+11:00');
const timer = document.getElementById('timer');

function updateTimer() {
  const seconds = Math.floor((reopenDate - Date.now()) / 1000);

  const days = Math.floor(seconds / 86400);
  const hours = Math.floor(seconds % 86400 / 3600);
  const minutes = Math.floor(seconds % 3600 / 60);
  const secs = seconds % 60;

  timer.textContent = days + ' DAYS ' + String(hours).padStart(2, '0') + ':' + String(minutes).padStart(2, '0') + ':' + String(secs).padStart(2, '0');
}

updateTimer();
setInterval(updateTimer, 1000);
