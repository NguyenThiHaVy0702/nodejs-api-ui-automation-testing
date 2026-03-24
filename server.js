'use strict'
const express = require('express');
const app = express();

const cors = require('cors');
const runner = require('./test-runner');

const bodyParser = require('body-parser');
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: false }));

const travellerDirectory = {
  polo: {
    name: 'Marco',
    surname: 'Polo',
    dates: '1254 - 1324'
  },
  colombo: {
    name: 'Cristoforo',
    surname: 'Colombo',
    dates: '1451 - 1506'
  },
  vespucci: {
    name: 'Amerigo',
    surname: 'Vespucci',
    dates: '1454 - 1512'
  },
  verrazzano: {
    name: 'Giovanni',
    surname: 'da Verrazzano',
    dates: '1485 - 1528'
  }
};

app.get('/', function (req, res) {
  res.sendFile(__dirname + '/views/index.html');
})

app.use(express.static(__dirname + '/public'));

app.get('/hello', function (req, res) {
  const name = req.query.name || 'Guest';
  res.type('txt').send('hello ' + name);
});

app.get('/health', function (req, res) {
  res.json({ status: 'ok' });
});

function normalizeSurname(surname) {
  if (typeof surname !== 'string') {
    return '';
  }

  return surname.trim().replace(/\s+/g, ' ').toLowerCase();
}

function findTravellerBySurname(surname) {
  const normalizedSurname = normalizeSurname(surname);

  if (!normalizedSurname) {
    return null;
  }

  if (normalizedSurname === 'da verrazzano' || normalizedSurname === 'verrazzano') {
    return travellerDirectory.verrazzano;
  }

  return travellerDirectory[normalizedSurname] || null;
}

const travellers = function (req, res) {
  let data = {};
  if (req.body && req.body.surname) {
    const traveller = findTravellerBySurname(req.body.surname);
    if (traveller) {
      data = traveller;
    } else {
      data = {
        name: 'unknown'
      }
    }
  }
  res.json(data);
};


app.route('/travellers')
  .put(travellers);

let error;
app.get('/_api/get-tests', cors(), function (req, res, next) {
  if (error)
    return res.json({ status: 'unavailable' });
  next();
},
  function (req, res, next) {
    if (!runner.report) return next();
    res.json(testFilter(runner.report, req.query.type, req.query.n));
  },
  function (req, res) {
    runner.on('done', function (report) {
      process.nextTick(() => res.json(testFilter(runner.report, req.query.type, req.query.n)));
    });
  });


const port = process.env.PORT || 3000;
if (require.main === module) {
  app.listen(port, function () {
    console.log("Listening on port " + port);
    console.log('Running Tests...');
    setTimeout(function () {
      try {
        runner.run();
      } catch (e) {
        error = e;
        console.log('Tests are not valid:');
        console.log(error);
      }
    }, 1500);
  });
}

function testFilter(tests, type, n) {
  let out;
  switch (type) {
    case 'unit':
      out = tests.filter(t => t.context.match('Unit Tests'));
      break;
    case 'functional':
      out = tests.filter(t => t.context.match('Functional Tests'));
      break;
    default:
      out = tests;
  }
  if (n !== undefined) {
    return out[n] || out;
  }
  return out;
}

app.normalizeSurname = normalizeSurname;
app.findTravellerBySurname = findTravellerBySurname;
app.testFilter = testFilter;

module.exports = app; // for testing
