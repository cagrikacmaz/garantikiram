// Rules of a rental contract: its dates, its amounts and what each party does next. No interface
// code, so the same file runs in the browser and in Node. Uses fees.js.
//
// status: draft (being filled in), ready (created, not sent), sent, correction, payment, done,
// cancelled, expired, ended. A contract is "Beklemede" from draft to payment. ended: the
// GarantiKiram service is over, the rental contract between the parties stays valid.
(function (scope, {quote,depositAllowed}) {
  const DAY = 24 * 60 * 60 * 1000;
  // In days: to open an invitation, to answer it, the extra time, the longest wait in total and how
  // long an expired contract can be opened again. Then how many corrections a party may ask for.
  const limits = {
    open:7, answer:7, extra:7, total:21, reactivate:30,
    corrections:3, correctionsPerWeek:3,
    months:[12,24,36], lastPayday:28
  };

  const iso = date => date.toISOString().slice(0,10);
  const utc = text => new Date(text.slice(0,10) + 'T00:00:00Z');
  // The day before the same date, "months" later.
  const endDate = (start,months) => {
    const date = utc(start);
    date.setUTCMonth(date.getUTCMonth() + Number(months));
    date.setUTCDate(date.getUTCDate() - 1);
    return iso(date);
  };
  // The first rent is paid with the contract. The others fall on the payment day of the next months.
  function dueDates({start,months,payday}) {
    const first = utc(start);
    return Array.from({length:months - 1},(_,i) => iso(new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth() + i + 1,payday))));
  }

  const rolesOf = contract => ['evsahibi','kiraci','emlakci'].filter(role => contract.parties[role]);
  // The Ev Sahibi pays all or half of the GarantiKiram Hak Edişi.
  const ownerShares = contract => Boolean(contract.payer) && contract.payer !== 'kiraci';
  const quoteOf = (contract,payer = contract.payer) => quote({
    rent:contract.rent,
    depositMonths:contract.deposit.months,
    depositAmount:contract.deposit.amount,
    commission:contract.parties.emlakci ? contract.commission : 0,
    payer
  });

  // deposit: {months} from 0 to 3, or {amount} when it was typed in. Zero months is "Depozito yok".
  const hasDeposit = ({deposit}) => (deposit.amount ?? deposit.months) > 0;
  // The key of the message when a deposit cannot be used, nothing when it is fine.
  function depositFault({deposit,rent}) {
    if (deposit.amount !== undefined && !(deposit.amount > 0)) return 'depositAmount';
    return depositAllowed(deposit.amount ?? rent * deposit.months,rent) ? '' : 'depositTooHigh';
  }
  const canReactivate = (contract,now = Date.now()) => contract.status === 'expired' && !contract.reactivated && now - new Date(contract.expiredAt) < limits.reactivate * DAY;

  // What a party has to do now. The names are keys of the texts in content/contract.js.
  function nextStep(contract,role,now) {
    const mine = contract.creator === role, party = contract.parties[role];
    switch (contract.status) {
      case 'draft': return 'continue';
      case 'ready': return 'invite';
      case 'sent':
        if (mine) return contract.extension?.state === 'asked' ? 'extension' : 'waitAnswers';
        return party.state === 'approved' ? 'waitOthers' : 'answer';
      case 'correction': return contract.correction.to === role ? 'correct' : 'waitCorrection';
      case 'payment':
        if (role === 'kiraci') return 'pay';
        return role === 'evsahibi' && ownerShares(contract) && !contract.shareApproved ? 'share' : 'waitPayment';
      case 'done': return 'document';
      case 'expired': return mine && canReactivate(contract,now) ? 'reactivate' : 'closed';
      default: return contract.barcode ? 'document' : 'closed';
    }
  }

  // Who may ask for which correction, and who answers it.
  const correctable = (contract,role) => role === 'emlakci' ? [] : ['rent','deposit',...(role === 'kiraci' ? [...(contract.parties.emlakci ? ['commission'] : []),'payer'] : [])];
  const correctionGoesTo = (contract,field) => field === 'commission' ? 'emlakci' : field === 'payer' ? 'evsahibi' : contract.creator;

  Object.assign(scope,{contractRules:{limits,endDate,dueDates,rolesOf,ownerShares,quoteOf,hasDeposit,depositFault,canReactivate,nextStep,correctable,correctionGoesTo}});
})(...(typeof window !== 'undefined' ? [window.GK,window.GK] : [module.exports,require('./fees.js')]));
