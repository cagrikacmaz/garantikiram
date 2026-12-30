// Amounts and rates as they are written on the site: 30.000 TL, 60,50 TL and %1. Kuruş are written
// only when there are any.
(function (scope) {
  const whole = new Intl.NumberFormat('tr-TR', { maximumFractionDigits:0 });
  const withKurus = new Intl.NumberFormat('tr-TR', { minimumFractionDigits:2, maximumFractionDigits:2 });
  const rate = new Intl.NumberFormat('tr-TR', { maximumFractionDigits:2 });
  scope.money = value => {
    const kurus = Math.round(Math.abs(value) * 100);
    return (value < 0 ? '−' : '') + (kurus % 100 ? withKurus : whole).format(kurus / 100) + ' TL';
  };
  scope.percent = value => '%' + rate.format(value * 100);
})(typeof window !== 'undefined' ? window.GK : module.exports);
