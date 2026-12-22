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
  // depositMonths: 1, 2 or 3. depositAmount replaces it when the amount is typed in.
  // commission: agent commission without VAT, 0 when there is no agent
  // payer: who pays the GarantiKiram Hakedişi, 'kiraci', 'evsahibi' or 'yari'
  function quote({ rent, depositMonths, depositAmount, commission = 0, payer }, rates = defaults) {
    if (!(payer in tenantShares)) throw new RangeError('payer');
    const deposit = depositAmount ?? rent * depositMonths;
    if (!depositAllowed(deposit, rent)) throw new RangeError('deposit');
    const fee = agentFee(commission, rent, rates);

    const serviceNet = round((deposit + rent) * rates.service);
    const serviceVat = round(serviceNet * rates.vat);
    const service = round(serviceNet + serviceVat);
    const first = split(service, tenantShares[payer]);

    const monthlyService = round(round(rent * rates.service) * (1 + rates.vat));
    const monthly = split(monthlyService, tenantShares[payer]);

    const beforePos = round(deposit + rent + fee.total + first.tenant);
    const pos = round(beforePos * rates.pos);
    return {
      rent, deposit,
      commission:fee.net, commissionVat:fee.vat, commissionTotal:fee.total,
      serviceNet, serviceVat, service,
      ownerService:first.owner, tenantService:first.tenant,
      monthlyService, ownerMonthlyService:monthly.owner, tenantMonthlyService:monthly.tenant,
      beforePos, pos,
      firstPayment:round(beforePos + pos),
      monthlyPayment:round((rent + monthly.tenant) * (1 + rates.pos)),
      ownerFirstRent:round(rent - first.owner),
      ownerMonthlyRent:round(rent - monthly.owner)
    };
  }
  // The tenant pays the commission. It is one month's rent at most and carries no Hakediş.
  function agentFee(commission, rent, rates = defaults) {
    const net = Math.min(rent, Math.max(0, commission));
    const vat = round(net * rates.vat);
    return { net, vat, total:round(net + vat) };
  }
  const depositAllowed = (amount, rent) => amount > 0 && amount <= rent * maxDepositMonths;

  Object.assign(scope, { quote, agentFee, depositAllowed });
})(...(typeof window !== 'undefined' ? [window.GK, window.GK.config.rates] : [module.exports, require('./config.js').config.rates]));
