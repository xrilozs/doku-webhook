// api/index.js
const express = require('express');
const path = require('path');
const dokuLogService = require('../services/dokuLogService');

const app = express();

// Parse JSON bodies for webhook
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from /public
app.use(express.static(path.join(__dirname, '..', 'public')));

// Home route - Webhook Dashboard
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'components', 'dashboard.html'));
});

// Webhook endpoint to receive requests
app.post('/webhook', async (req, res) => {
  try {
    const requestData = {
      timestamp: new Date().toISOString(),
      method: req.method,
      url: req.url,
      headers: req.headers,
      body: req.body,
      query: req.query,
      ip: req.ip
    };

    // Store in database (payload will be stored as text)
    const logEntry = await dokuLogService.createLog(requestData);
    
    console.log('Webhook received and stored:', logEntry.id);

    res.status(200).json({
      success: true,
      message: 'Webhook received and stored',
      logId: logEntry.id,
      timestamp: logEntry.created_at
    });
  } catch (error) {
    console.error('Error processing webhook:', error);
    res.status(500).json({
      success: false,
      message: 'Error processing webhook',
      error: error.message
    });
  }
});

// API endpoint to get logs with pagination
app.get('/api/logs', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const startDate = req.query.startDate || null;
    const endDate = req.query.endDate || null;
    
    const result = await dokuLogService.getLogs(page, limit, startDate, endDate);
    
    res.json({
      success: true,
      data: result.data,
      pagination: result.pagination
    });
  } catch (error) {
    console.error('Error fetching logs:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching logs',
      error: error.message
    });
  }
});

// API endpoint to get specific log detail
app.get('/api/logs/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const log = await dokuLogService.getLogDetail(id);
    
    res.json({
      success: true,
      data: log
    });
  } catch (error) {
    console.error('Error fetching log detail:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching log detail',
      error: error.message
    });
  }
});

// API endpoint to clear all logs
app.delete('/api/logs/clear', async (req, res) => {
  try {
    const result = await dokuLogService.clearAllLogs();
    
    res.json({
      success: true,
      message: result.message
    });
  } catch (error) {
    console.error('Error clearing logs:', error);
    res.status(500).json({
      success: false,
      message: 'Error clearing logs',
      error: error.message
    });
  }
});

// Health check
app.get('/healthz', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Local dev listener (ignored on Vercel)
app.listen(3000, () => console.log('Server running on http://localhost:3000'));

module.exports = app;
