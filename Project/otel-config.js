import * as net from "net";

const ALLOWED_LEVELS = ["INFO", "WARN", "ERROR"];

export class LogstashLogger {
  constructor(host = "logstash", port = 5044) {
    this.host = host;
    this.port = port;
    this.queue = [];
    this.connected = false;
    this.socket = null;
    this.reconnectInterval = 5000;
    this.connect();
  }

  connect() {
    try {
      this.socket = net.createConnection(
        { host: this.host, port: this.port },
        () => {
          this.connected = true;
          while (this.queue.length > 0) {
            const log = this.queue.shift();
            this.send(log);
          }
        },
      );

      this.socket.on("error", () => {
        this.connected = false;
      });

      this.socket.on("close", () => {
        this.connected = false;
        setTimeout(() => this.connect(), this.reconnectInterval);
      });
    } catch (error) {
      setTimeout(() => this.connect(), this.reconnectInterval);
    }
  }

  send(logRecord) {
    const message = JSON.stringify(logRecord) + "\n";
    if (this.connected && this.socket) {
      try {
        this.socket.write(message, (error) => {
          if (error) {
            this.queue.push(logRecord);
            this.connected = false;
          }
        });
      } catch (error) {
        this.queue.push(logRecord);
        this.connected = false;
      }
    } else {
      this.queue.push(logRecord);
    }
  }

  info(message, attributes = {}) {
    this.log("INFO", message, attributes);
  }

  warn(message, attributes = {}) {
    this.log("WARN", message, attributes);
  }

  error(message, attributes = {}) {
    this.log("ERROR", message, attributes);
  }

  log(level, message, attributes = {}) {
    if (!ALLOWED_LEVELS.includes(level)) {
      return;
    }
    const logRecord = {
      timestamp: new Date().toISOString(),
      level,
      message,
      ...attributes,
    };
    this.send(logRecord);
  }

  close() {
    if (this.socket) {
      this.socket.destroy();
    }
  }
}

export const logger = new LogstashLogger(
  process.env.LOGSTASH_HOST || "logstash",
  parseInt(process.env.LOGSTASH_PORT || "5044", 10),
);

process.on("SIGTERM", () => {
  logger.close();
  process.exit(0);
});
