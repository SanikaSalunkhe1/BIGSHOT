import mongoose from 'mongoose';

export class HealthController {
  static getLive(req, res) {
    res.json({
      status: 'UP',
      timestamp: new Date().toISOString(),
      uptime: process.uptime()
    });
  }

  static async getReady(req, res) {
    const isDbConnected = mongoose.connection.readyState === 1;

    if (!isDbConnected) {
      return res.status(503).json({
        status: 'DOWN',
        database: 'DISCONNECTED',
        timestamp: new Date().toISOString()
      });
    }

    res.json({
      status: 'READY',
      database: 'CONNECTED',
      timestamp: new Date().toISOString()
    });
  }
}
