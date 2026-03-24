const chai = require('chai');
const assert = chai.assert;

const app = require('../server');

suite('Unit Tests', function () {
  suite('normalizeSurname()', function () {
    test('normalizes mixed case input', function () {
      assert.strictEqual(app.normalizeSurname('VeSpUcCi'), 'vespucci');
    });

    test('trims outer whitespace', function () {
      assert.strictEqual(app.normalizeSurname('  Colombo  '), 'colombo');
    });

    test('collapses repeated inner whitespace', function () {
      assert.strictEqual(app.normalizeSurname('da    Verrazzano'), 'da verrazzano');
    });

    test('returns an empty string for invalid values', function () {
      assert.strictEqual(app.normalizeSurname(null), '');
      assert.strictEqual(app.normalizeSurname(undefined), '');
      assert.strictEqual(app.normalizeSurname({ surname: 'Polo' }), '');
    });
  });

  suite('findTravellerBySurname()', function () {
    test('returns Marco Polo when surname is polo', function () {
      assert.deepEqual(app.findTravellerBySurname('Polo'), {
        name: 'Marco',
        surname: 'Polo',
        dates: '1254 - 1324'
      });
    });

    test('supports the shorthand alias verrazzano', function () {
      assert.deepEqual(app.findTravellerBySurname('verrazzano'), {
        name: 'Giovanni',
        surname: 'da Verrazzano',
        dates: '1485 - 1528'
      });
    });

    test('supports whitespace and case-insensitive lookup', function () {
      assert.deepEqual(app.findTravellerBySurname('  dA   veRRAzzAno '), {
        name: 'Giovanni',
        surname: 'da Verrazzano',
        dates: '1485 - 1528'
      });
    });

    test('returns null when the traveller does not exist', function () {
      assert.isNull(app.findTravellerBySurname('Magellan'));
    });

    test('returns null when surname is missing', function () {
      assert.isNull(app.findTravellerBySurname(''));
      assert.isNull(app.findTravellerBySurname());
    });
  });

  suite('testFilter()', function () {
    const report = [
      { context: 'Unit Tests -> normalizeSurname()' },
      { context: 'Functional Tests -> Integration tests with chai-http' },
      { context: 'Functional Tests with Zombie.js -> form flow' }
    ];

    test('returns only unit test entries when type is unit', function () {
      assert.deepEqual(app.testFilter(report, 'unit'), [report[0]]);
    });

    test('returns functional entries across API and UI contexts', function () {
      assert.deepEqual(app.testFilter(report, 'functional'), [report[1], report[2]]);
    });

    test('returns the nth test when n is provided', function () {
      assert.deepEqual(app.testFilter(report, undefined, 1), report[1]);
    });
  });
});
