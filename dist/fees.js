// Amounts come from the supplied sample tariff. Keep them independent of the UI.
(function (scope) {
  const rates = { service: .01, tax: .20, annualPremium: .042 };
  const round = value => Math.round((value + Number.EPSILON) * 100) / 100;
  function quote({role, rent, deposit, payer, insurance, premiumPayer, broker, commission}) {
    const share = person => person === 'both' ? .5 : Number(person) === role ? 1 : 0;
    const depositValue = rent * deposit;
    const fee = amount => round(amount * rates.service * (1 + rates.tax) * share(payer));
    const rentFee = fee(rent);
    const depositFee = fee(depositValue);
    const premium = insurance ? round(rent * 12 * rates.annualPremium * share(premiumPayer)) : 0;
    const base = Math.min(rent, Math.max(0,commission));
    const vat = round(base * rates.tax);
    const gross = round(base + vat);
    if (role === 0) {
      const monthly = round(rent - rentFee);
      return { title:'Her ay hesabınıza geçen', total:monthly, rows:[
        ['Aylık kira',rent],
        ['Aylık hizmet bedeli payınız', -rentFee],
        ['Depozito hizmet bedeli payınız (tek sefer)', -depositFee],
        ...(insurance ? [['Yıllık sigorta primi payınız', -premium]] : []),
        ['12 ayda elinize geçen', round(monthly * 12 - depositFee - premium)]
      ]};
    }
    if (role === 1) {
      return { title:'İlk ödemeniz', total:round(rent + depositValue + rentFee + depositFee + premium + (broker ? gross : 0)), rows:[
        ['İlk kira',rent],['Blokeli depozito',depositValue],
        ['İlk kira ve depozito için hizmet bedeli payınız',round(rentFee + depositFee)],
        ...(broker ? [['Komisyon (KDV dahil)', gross]] : []),
        ...(insurance ? [['Yıllık sigorta primi payınız',premium]] : []),
        ['Sonraki aylarda ödeme', round(rent + rentFee)]
      ]};
    }
    return {title:'Komisyonunuz (KDV dahil)',total:gross,rows:[
      ['Komisyon',base],['KDV (%20)',vat],['GarantiKiram kesintisi',0],['Panel kullanımı','İlk 12 ay ücretsiz'],['Sonraki yıllar','15 USD / yıl']
    ]};
  }
  scope.quote = quote;
})(typeof window !== 'undefined' ? window : module.exports);
