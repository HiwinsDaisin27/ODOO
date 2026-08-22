const http = require('http');

/**
 * Helper to make HTTP requests against the local test server.
 */
const makeRequest = (method, path, token, body = null) => {
  return new Promise((resolve, reject) => {
    const headers = {
      'Content-Type': 'application/json'
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const options = {
      hostname: 'localhost',
      port: 5001,
      path: path,
      method: method,
      headers: headers
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        try {
          const parsed = data ? JSON.parse(data) : {};
          resolve({
            status: res.statusCode,
            headers: res.headers,
            body: parsed
          });
        } catch (e) {
          resolve({
            status: res.statusCode,
            headers: res.headers,
            body: data
          });
        }
      });
    });

    req.on('error', (err) => {
      reject(err);
    });

    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
};

/**
 * Asserts equality and throws error if conditions fail.
 */
const assertEqual = (actual, expected, message) => {
  if (actual !== expected) {
    throw new Error(`${message} | Expected: ${expected}, Got: ${actual}`);
  }
};

module.exports = {
  makeRequest,
  assertEqual
};
