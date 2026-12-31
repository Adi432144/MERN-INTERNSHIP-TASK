import http from 'node:http'
import mongoose from 'mongoose'
import { Server } from 'socket.io'
import { config } from './config.js'
import { createLogger } from './lib/logger.js'
import { createApp } from './app.js'

const logger=createLogger();
process.on('uncaughtException',(err)=>logger.error('Uncaught exception (kept alive)',{error:err.message}));
process.on('unhandledRejection',(reason)=>logger.error('Unhandled rejection (kept alive)',{error:String(reason)}));

async function start(){
  const started=Date.now();
  await mongoose.connect(config.mongoUri);
  const ioHolder = {};
  const app = createApp({ logger, io: { emit: (...args) => ioHolder.io?.emit(...args) } });
  const server = http.createServer(app);
  const io = new Server(server, { cors: { origin: config.clientOrigin } });
  ioHolder.io = io;
  io.on('connection', (socket)=>{ logger.info('socket connected',{id:socket.id}); socket.on('disconnect', ()=>logger.info('socket disconnected',{id:socket.id})); });
  server.listen(config.port, ()=> logger.info('Server started',{port:config.port,env:config.nodeEnv,app:config.appName,startupMs:Date.now()-started}));
}
start().catch((err)=>{ logger.error('Startup failed',{error:err.message}); process.exit(1) })
