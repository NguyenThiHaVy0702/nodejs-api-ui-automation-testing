'use strict';

const fs = require('fs');
const Path = require('path');
const Request = require('request');
const URL = require('url');

function applyZombieWindowsPatch(Browser) {
  if (process.platform !== 'win32' || Browser.__windowsHttpPatchApplied) {
    return;
  }

  Browser.__windowsHttpPatchApplied = true;

  Browser.Pipeline.makeHTTPRequest = function (browser, request) {
    const url = request.url;
    const parsedUrl = URL.parse(url);

    if (parsedUrl.protocol === 'file:') {
      if (request.method !== 'GET') {
        return new Browser.Response('', { url, status: 405 });
      }

      const filename = Path.normalize(decodeURI(parsedUrl.pathname));
      if (!fs.existsSync(filename)) {
        return new Browser.Response('', { url, status: 404 });
      }

      return new Browser.Response(fs.createReadStream(filename), {
        url,
        status: 200
      });
    }

    const cookieHeader = browser.cookies.serialize(parsedUrl.hostname, parsedUrl.pathname);
    if (cookieHeader) {
      request.headers.append('Cookie', cookieHeader);
    }

    const consumeBody =
      (/^POST|PUT/.test(request.method) && request._consume()) || Promise.resolve(null);

    return Promise.resolve(consumeBody).then(function (body) {
      const requestOptions = {
        method: request.method,
        uri: request.url,
        headers: request.headers.toObject(),
        proxy: browser.proxy,
        body,
        jar: false,
        followRedirect: false,
        strictSSL: browser.strictSSL
      };

      if (browser.localAddress && browser.localAddress !== '0.0.0.0') {
        requestOptions.localAddress = browser.localAddress;
      }

      return new Promise(function (resolve, reject) {
        Request(requestOptions)
          .on('response', function (response) {
            const headers = [];

            Object.keys(response.headers).forEach(function (name) {
              const value = response.headers[name];
              if (Array.isArray(value)) {
                value.forEach(function (item) {
                  headers.push([name, item]);
                });
              } else {
                headers.push([name, value]);
              }
            });

            resolve(
              new Browser.Response(response, {
                url: request.url,
                status: response.statusCode,
                headers: new Browser.Headers(headers)
              })
            );
          })
          .on('error', reject);
      });
    });
  };
}

module.exports = applyZombieWindowsPatch;
