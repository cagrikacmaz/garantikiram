// Fees of a rental contract. Rates come from config.js. Keep this file independent of the UI.
(function (scope, defaults) {
  const round = value => Math.round(value * 100) / 100;
  // The owner's part is taken from whole kuruş and rounded down, the tenant gets the rest.
  const split = (amount, tenantShare) => {
    const total = Math.round(amount * 100);
    const owner = Math.floor(total * (1 - tenantShare));
    return { owner:owner / 100, tenant:(total - owner) / 100 };
  };
  const tenantShares = { kiraci:1, evsahibi:0, yari:.5 };
  const maxDepositMonths = 3;

  // rent: monthly rent
  // depositMonths: 0 to 3, 0 when there is no deposit. depositAmount replaces it when it is typed in.
  // commission: agent commission without VAT, 0 when there is no agent
  // payer: who pays the GarantiKiram Hak Edişi, 'kiraci', 'evsahibi' or 'yari'
  function quote({ rent, depositMonths, depositAmount, commission = 0, payer }, rates = defaults) {
    if (!(payer in tenantShares)) throw new RangeError('payer');
    const deposit = depositAmount ?? rent * depositMonths;
    if (!depositAllowed(deposit, rent)) throw new RangeError('deposit');
    const fee = agentFee(commission, rent, rates);

    const serviceNet = round((deposit + rent) * rates.service);
    const serviceVat = round(serviceNet * rates.vat);
    const service = round(serviceNet + serviceVat);
    const first = split(service, tenantShares[payer]);

    const monthlyServiceNet = round(rent * rates.service);
    const monthlyServiceVat = round(monthlyServiceNet * rates.vat);
    const monthlyService = round(monthlyServiceNet + monthlyServiceVat);
    const monthly = split(monthlyService, tenantShares[payer]);

    return {
      rent, deposit,
      commission:fee.net, commissionVat:fee.vat, commissionTotal:fee.total,
      serviceNet, serviceVat, service,
      ownerService:first.owner, tenantService:first.tenant,
      monthlyServiceNet, monthlyServiceVat, monthlyService,
      ownerMonthlyService:monthly.owner, tenantMonthlyService:monthly.tenant,
      firstPayment:round(deposit + rent + fee.total + first.tenant),
      monthlyPayment:round(rent + monthly.tenant),
      ownerFirstRent:round(rent - first.owner),
      ownerMonthlyRent:round(rent - monthly.owner)
    };
  }
  // The tenant pays the commission. It is one month's rent at most and carries no Hak Ediş.
  function agentFee(commission, rent, rates = defaults) {
    const net = Math.min(rent, Math.max(0, commission));
    const vat = round(net * rates.vat);
    return { net, vat, total:round(net + vat) };
  }
  // No deposit is allowed. A typed amount has to be above 0, which the forms check.
  const depositAllowed = (amount, rent) => amount >= 0 && amount <= rent * maxDepositMonths;

  Object.assign(scope, { quote, agentFee, depositAllowed });
})(...(typeof window !== 'undefined' ? [window.GK, window.GK.config.rates] : [module.exports, require('./config.js').config.rates]));
