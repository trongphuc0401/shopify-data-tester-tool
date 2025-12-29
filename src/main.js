import './style.css';
import * as XLSX from 'xlsx';
import { createApp } from './app';
import { FileHandler } from './fileHandler';
import { DataAnalyzer } from './analyzer';
import { UIRenderer } from './renderer';
import { ExportManager } from './export';
import { exportToPDF } from './exportPDF';

// Initialize the app
const app = createApp();
document.querySelector('#app').innerHTML = app;

// State
let originalData = null;
let newData = null;
let analysisResult = null;

// Instances
const fileHandler = new FileHandler();
const analyzer = new DataAnalyzer();
const renderer = new UIRenderer();
const exportManager = new ExportManager();

// Event Listeners
document.getElementById('originalFile').addEventListener('change', (e) => {
  fileHandler.handleFile(e.target.files[0], 'original', (data) => {
    originalData = data;
    document.getElementById('originalFileName').textContent = e.target.files[0].name;
    document.getElementById('originalFileName').classList.add('loaded');
    document.getElementById('originalBox').classList.add('active');
    checkReadyToAnalyze();
  });
});

document.getElementById('newFile').addEventListener('change', (e) => {
  fileHandler.handleFile(e.target.files[0], 'new', (data) => {
    newData = data;
    document.getElementById('newFileName').textContent = e.target.files[0].name;
    document.getElementById('newFileName').classList.add('loaded');
    document.getElementById('newBox').classList.add('active');
    checkReadyToAnalyze();
  });
});

document.getElementById('analyzeBtn').addEventListener('click', analyzeData);

document.getElementById('exportMarkdown').addEventListener('click', () => {
  exportManager.exportMarkdown(analysisResult);
});

document.getElementById('exportCSV').addEventListener('click', () => {
  exportManager.exportCSV(analysisResult);
});

document.getElementById('exportJSON').addEventListener('click', () => {
  exportManager.exportJSON(analysisResult);
});

document.getElementById('exportPDF').addEventListener('click', async () => {
  if (!analysisResult) {
    alert('Vui lòng phân tích dữ liệu trước khi xuất PDF!');
    return;
  }
  
  try {
    // Show loading state
    const btn = document.getElementById('exportPDF');
    const originalText = btn.innerHTML;
    btn.innerHTML = '⏳ Đang tạo PDF...';
    btn.disabled = true;
    
    // Generate PDF
    const filename = await exportToPDF(analysisResult);
    
    // Success notification
    btn.innerHTML = '✅ Đã tải xuống!';
    setTimeout(() => {
      btn.innerHTML = originalText;
      btn.disabled = false;
    }, 2000);
    
    console.log(`PDF exported successfully: ${filename}`);
  } catch (error) {
    console.error('Error exporting PDF:', error);
    alert('Có lỗi khi xuất PDF. Vui lòng thử lại!');
    
    // Reset button
    const btn = document.getElementById('exportPDF');
    btn.innerHTML = '📄 Tải báo cáo PDF';
    btn.disabled = false;
  }
});

// Tab switching
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const tabName = btn.dataset.tab;
    switchTab(tabName);
  });
});

function checkReadyToAnalyze() {
  if (originalData && newData) {
    document.getElementById('analyzeBtn').disabled = false;
  }
}

function analyzeData() {
  if (!originalData || !newData) return;
  
  document.getElementById('loading').classList.add('show');
  
  setTimeout(() => {
    analysisResult = analyzer.analyze(originalData, newData);
    renderer.displayResults(analysisResult);
    
    document.getElementById('loading').classList.remove('show');
    document.getElementById('results').classList.add('show');
    
    // Scroll to results
    document.getElementById('results').scrollIntoView({ behavior: 'smooth' });
  }, 500);
}

function switchTab(tabName) {
  // Update buttons
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.remove('active');
  });
  document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
  
  // Update content
  document.querySelectorAll('.tab-content').forEach(content => {
    content.classList.remove('active');
  });
  document.getElementById(`tab-${tabName}`).classList.add('active');
}
