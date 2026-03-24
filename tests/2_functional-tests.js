const chai = require('chai');
const assert = chai.assert;

const server = require('../server');
const applyZombieWindowsPatch = require('./helpers/zombie-windows-patch');

const chaiHttp = require('chai-http');
chai.use(chaiHttp);

suite('Functional Tests', function () {
  this.timeout(5000);
  suite('Integration tests with chai-http', function () {
    // #1
    test('Test GET /hello with no name', function (done) {
      chai
        .request(server)
        .get('/hello')
        .end(function (err, res) {
          assert.equal(res.status, 200);
          assert.equal(res.text, 'hello Guest');
          done();
        });
    });
    // #2
    test('Test GET /hello with your name', function (done) {
      chai
        .request(server)
        .get('/hello?name=xy_z')
        .end(function (err, res) {
          assert.equal(res.status, 200);
          assert.equal(res.text, 'hello xy_z');
          done();
        });
    });
    // #3
    test('Send {surname: "Colombo"}', function (done) {
      chai
        .request(server)
        .put('/travellers')
        .send({ surname: 'Colombo' })

        .end(function (err, res) {
          assert.equal(res.status, 200);
          assert.equal(res.type, 'application/json');
          assert.deepEqual(res.body, {
            name: 'Cristoforo',
            surname: 'Colombo',
            dates: '1451 - 1506'
          });

          done();
        });
    });
    // #4
    test('Send {surname: "da Verrazzano"}', function (done) {
      chai
        .request(server)
        .put('/travellers')
        .send({ surname: 'da Verrazzano' })
        .end(function (err, res) {
          assert.equal(res.status, 200);
          assert.equal(res.type, 'application/json');
          assert.deepEqual(res.body, {
            name: 'Giovanni',
            surname: 'da Verrazzano',
            dates: '1485 - 1528'
          });
          done();
        });
    });
  });
});

const Browser = require('zombie');
applyZombieWindowsPatch(Browser);
Browser.localhost('127.0.0.1', 3000);
const browser = new Browser();

suite('Functional Tests with Zombie.js', function () {
  this.timeout(5000);
  let listener;

  suiteSetup(function (done) {
    listener = server.listen(3000, done);
  });

  suiteTeardown(function (done) {
    browser.destroy();
    listener.close(done);
  });



  suite('Headless browser', function () {
    test('should have a working "site" property', function() {
      assert.isNotNull(browser.site);
    });
  });

  suite('"Famous Italian Explorers" form', function () {
    // #5
    test('Submit the surname "Colombo" in the HTML form', function (done) {
      browser
        .visit('/')
        .then(() => {
          return browser.fill('surname', 'Colombo');
        })
        .then(() => {
          return browser.pressButton('submit');
        })
        .then(() => {
          assert.equal(browser.text('#name'), 'Cristoforo');
          assert.equal(browser.text('#surname'), 'Colombo');
          assert.equal(browser.text('#dates'), '1451 - 1506');
          done();
        })
        .catch(done);
    });
    // #6
    test('Submit the surname "Vespucci" in the HTML form', function (done) {
      browser
        .visit('/')
        .then(() => {
          return browser.fill('surname', 'Vespucci');
        })
        .then(() => {
          return browser.pressButton('submit');
        })
        .then(() => {
          assert.equal(browser.text('#name'), 'Amerigo');
          assert.equal(browser.text('#surname'), 'Vespucci');
          assert.equal(browser.text('#dates'), '1454 - 1512');
          done();
        })
        .catch(done);
    });
  });
});
