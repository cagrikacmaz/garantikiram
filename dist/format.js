// Amounts and rates as they are written on the site: 30.000,00 TRY and %1,2.
(function (scope) {
  const amount = new Intl.NumberFormat('tr-TR', { minimumFractionDigits:2, maximumFractionDigits:2 });
  const rate = new Intl.NumberFormat('tr-TR', { maximumFractionDigits:2 });
  scope.money = value => (value < 0 ? '−' : '') + amount.format(Math.abs(value)) + ' TRY';
  scope.percent = value => '%' + rate.format(value * 100);
})(typeof window !== 'undefined' ? window.GK : module.exports);
