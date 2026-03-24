const chai = require('chai');
const assert = chai.assert;
const chaiHttp = require('chai-http');

const server = require('../server');

chai.use(chaiHttp);

suite('Regression Tests', function () {
  this.timeout(5000);

  suite('API edge cases', function () {
    test('GET /health returns a healthy status payload', function (done) {
      chai
        .request(server)
        .get('/health')
        .end(function (err, res) {
          assert.equal(res.status, 200);
          assert.deepEqual(res.body, { status: 'ok' });
          done();
        });
    });

    test('PUT /travellers returns unknown for unsupported surnames', function (done) {
      chai
        .request(server)
        .put('/travellers')
        .send({ surname: 'Magellan' })
        .end(function (err, res) {
          assert.equal(res.status, 200);
          assert.deepEqual(res.body, { name: 'unknown' });
          done();
        });
    });

    test('PUT /travellers accepts extra spaces in the surname', function (done) {
      chai
        .request(server)
        .put('/travellers')
        .send({ surname: '  da    Verrazzano  ' })
        .end(function (err, res) {
          assert.equal(res.status, 200);
          assert.deepEqual(res.body, {
            name: 'Giovanni',
            surname: 'da Verrazzano',
            dates: '1485 - 1528'
          });
          done();
        });
    });

    test('PUT /travellers returns an empty object when surname is missing', function (done) {
      chai
        .request(server)
        .put('/travellers')
        .send({})
        .end(function (err, res) {
          assert.equal(res.status, 200);
          assert.deepEqual(res.body, {});
          done();
        });
    });
  });

  suite('UI smoke checks', function () {
    test('GET / serves the application shell', function (done) {
      chai
        .request(server)
        .get('/')
        .end(function (err, res) {
          assert.equal(res.status, 200);
          assert.include(res.text, 'Automated Testing');
          assert.include(res.text, 'Famous Italian Explorers');
          done();
        });
    });

    test('GET /client.js serves the frontend ajax helper', function (done) {
      chai
        .request(server)
        .get('/client.js')
        .end(function (err, res) {
          assert.equal(res.status, 200);
          assert.match(res.header['content-type'], /javascript/);
          done();
        });
    });
  });
});
