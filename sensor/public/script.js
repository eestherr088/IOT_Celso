// --- Configurações do Firebase ---
const firebaseConfig = {
  apiKey: "AIzaSyBTYIzxjQCWv1tqiZlE40amKHiBJd9XRL8",
  authDomain: "esp32-24b4e.firebaseapp.com",
  databaseURL: "https://esp32-24b4e-default-rtdb.firebaseio.com",
  projectId: "esp32-24b4e",
  storageBucket: "esp32-24b4e.firebasestorage.app",
  messagingSenderId: "888140870267",
  appId: "1:888140870267:web:5329c47aec064e3470e8de"
};

firebase.initializeApp(firebaseConfig);
const database = firebase.database();

database.ref().once('value').then(() => {
  console.log("✅ Conectado ao Firebase com sucesso!");
}).catch((err) => {
  console.error("❌ Erro ao conectar ao Firebase:", err);
});

const leiturasRef = database.ref('leituras');

// === Elementos HTML ===
const temperaturaElement = document.getElementById('temperatura');
const umidadeElement = document.getElementById('umidade');
const luminosidadeElement = document.getElementById('luminosidade');

// === Gráfico de Temperatura ===
const ctxTemp = document.getElementById('tempChart').getContext('2d');
const tempChart = new Chart(ctxTemp, {
  type: 'line',
  data: { labels: [], datasets: [{
    label: 'Temperatura (°C)',
    data: [],
    borderColor: '#ff6384',
    backgroundColor: 'rgba(255, 99, 132, 0.2)',
    borderWidth: 2,
    pointRadius: 3,
    fill: true,
    tension: 0.4
  }] },
  options: chartOptions()
});

// === Gráfico de Umidade ===
const ctxUmid = document.getElementById('umidChart').getContext('2d');
const umidChart = new Chart(ctxUmid, {
  type: 'line',
  data: { labels: [], datasets: [{
    label: 'Umidade (%)',
    data: [],
    borderColor: '#36a2eb',
    backgroundColor: 'rgba(54, 162, 235, 0.2)',
    borderWidth: 2,
    pointRadius: 3,
    fill: true,
    tension: 0.4
  }] },
  options: chartOptions()
});

// === Gráfico de Luminosidade ===
const ctxLum = document.getElementById('lumChart').getContext('2d');
const lumChart = new Chart(ctxLum, {
  type: 'line',
  data: { labels: [], datasets: [{
    label: 'Luminosidade (LDR)',
    data: [],
    borderColor: '#fcd34d',
    backgroundColor: 'rgba(252, 211, 77, 0.2)',
    borderWidth: 2,
    pointRadius: 3,
    fill: true,
    tension: 0.4
  }] },
  options: chartOptions()
});

// === Funções auxiliares ===
function chartOptions() {
  return {
    plugins: { legend: { labels: { color: '#828282ff' } } },
    scales: {
      x: { ticks: { color: '#828282ff' } },
      y: { beginAtZero: true, ticks: { color: '#828282ff' } }
    },
    responsive: true,
    maintainAspectRatio: false
  };
}

function updateChart(chart, label, value) {
  chart.data.labels.push(label);
  chart.data.datasets[0].data.push(value);
  if (chart.data.labels.length > 20) {
    chart.data.labels.shift();
    chart.data.datasets[0].data.shift();
  }
  chart.update();
}

// === Leitura em tempo real ===
leiturasRef.limitToLast(1).on('child_added', (snapshot) => {
  const leitura = snapshot.val();
  if (!leitura) return;

  const temperatura = Number(leitura.temperatura);
  const umidade = Number(leitura.umidade);
  const luminosidade = Number(leitura.luminosidade);
  const timestamp = leitura.timestamp ? new Date(leitura.timestamp * 1000) : new Date();
  const hora = timestamp.toLocaleTimeString('pt-BR', { hour12: false });

  temperaturaElement.textContent = `${temperatura.toFixed(1)} °C`;
  umidadeElement.textContent = `${umidade.toFixed(1)} %`;
  luminosidadeElement.textContent = `${luminosidade}`;

  updateChart(tempChart, hora, temperatura);
  updateChart(umidChart, hora, umidade);
  updateChart(lumChart, hora, luminosidade);
});
