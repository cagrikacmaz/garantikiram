// Moves a rental contract that is already running to GarantiKiram. The Mülk Sahibi or the Kiracı fills
// in the form, the other one answers, then the Kiracı chooses a card and approves the regular
// payment. Requests are kept with the contracts of contracts.js and follow the same rules.
(function (scope, {rules, contractRules, mock}) {
  const {call,fail,signedIn,stamp} = mock;
  const {OPEN,iso,random,roleIn,partyOf,mine,started,answering,accessKey,view,note,tell,cancel,samePlace} = mock.desk;
  const {limits,today,addMonths,charges,ownerShares,quoteOf} = contractRules;
  const DAY = 24 * 60 * 60 * 1000;
  const otherSide = role => role === 'evsahibi' ? 'kiraci' : 'evsahibi';
  const FIELDS = ['property','rent','payday','start','months','renewal','renewalDate','file','payer','iban'];
  // What the other side can mark as wrong.
  const correctable = ['property','rent','payday','start','months','renewal','renewalDate','file','payer'];
  const paymentApprovals = ['duzenli-odeme','cayma-tasima','on-bilgilendirme','mesafeli-hizmet'];

  function form(data,id) {
    const moved = started(data,id,'draft','correction');
    if (!moved.transfer) fail('contractMoved');
    return moved;
  }
  function answered(data,id,role) {
    const answer = answering(data,id,role);
    if (!answer.found.transfer) fail('contractMoved');
    return answer;
  }
  // An approval that is given again replaces the earlier one.
  function approve(moved,role,ids) {
    moved.approvals = [...moved.approvals.filter(item => item.role !== role || !ids.includes(item.id)),...stamp(ids).map(item => ({...item,role}))];
  }

  // The request of the Mülk Sahibi comes first. The Kiracı answers it instead of opening another one.
  const byOwner = (data,member,property) => data.contracts.find(other => other.transfer && other.creator === 'evsahibi' && OPEN.includes(other.status)
    && roleIn(other,member) === 'kiraci' && (!property || samePlace(other.property,property)));
  // What the member already has for this place.
  function checkPlace(data,moved,member,property = moved.property) {
    const same = data.contracts.filter(other => other !== moved && samePlace(other.property,property) && roleIn(other,member));
    if (same.some(({status}) => status === 'done')) fail('transferActive');
    const owners = moved.creator === 'kiraci' && byOwner(data,member,property);
    if (owners) fail('transferByOwner',{contract:owners.id});
    for (const other of same.filter(({status}) => OPEN.includes(status))) {
      if (!other.transfer) fail('contractRunning');
      if (other.creator === moved.creator || other.status === 'payment') fail('transferRunning');
    }
  }
  const samePerson = (a,b) => ['phone','email'].some(channel => a[channel] && a[channel] === b[channel]);

  const transfer = {
    correctable,
    start:call((data,role) => {
      const member = signedIn(data);
      if (!['evsahibi','kiraci'].includes(role)) fail('transferRole');
      if (!member.profiles[role]?.complete) fail('profileNeeded');
      const owners = role === 'kiraci' && byOwner(data,member);
      if (owners) fail('transferByOwner',{contract:owners.id});
      const draft = {
        id:'TSM-' + today().slice(0,4) + '-' + random(8,'0123456789'), transfer:true, creator:role, status:'draft', at:iso(),
        property:null, parties:{evsahibi:null,kiraci:null,[role]:partyOf(member,role)},
        deposit:{months:0}, commission:0, payer:null, file:null,
        corrections:[], correction:null, invites:[], approvals:[], history:[]
      };
      note(draft,'moveStarted',role);
      data.contracts.push(draft);
      member.role = role;
      return view(draft,role);
    }),
    // Keeps the answers of one screen. party: name, phone and email of the other side. file: only
    // the name of the old contract, the file itself stays where it is.
    save:call((data,id,{party,...fields}) => {
      const moved = form(data,id), role = otherSide(moved.creator), known = moved.parties[role];
      if (fields.property) checkPlace(data,moved,signedIn(data),fields.property);
      for (const name of FIELDS) if (name in fields) moved[name] = fields[name];
      if (party) {
        // Someone else than before starts from the beginning.
        const same = known && known.phone === party.phone && known.email === party.email;
        if (!same) data.access = data.access.filter(key => key !== accessKey(id,role));
        moved.parties[role] = {...(same ? known : {member:null,state:'none'}),...party};
      }
      return view(moved,moved.creator);
    }),
    // The preview with its declaration. The invitation goes to the phone and to the e-mail address.
    send:call((data,id,approvals) => {
      const moved = form(data,id), {creator} = moved, role = otherSide(creator), party = moved.parties[role], owner = creator === 'evsahibi';
      if (!party || FIELDS.some(name => !moved[name] && (owner || name !== 'iban'))) fail('transferMissing');
      if (moved.start > today()) fail('oldStart');
      if (moved.renewalDate <= today() || moved.renewalDate > addMonths(today(),moved.months)) fail('renewalDate');
      checkPlace(data,moved,signedIn(data));
      if (!approvals.includes('tasima-beyani-' + creator)) fail('transferDeclaration');
      if (owner && ownerShares(moved) && !approvals.includes('hak-edis-payi')) fail('shareApproval');
      if (owner) for (const other of data.contracts) {
        const sameTenant = other !== moved && other.transfer && other.creator === 'kiraci' && OPEN.includes(other.status) && samePlace(other.property,moved.property)
          && (roleIn(other,signedIn(data)) === 'evsahibi' || samePerson(other.parties.kiraci,party));
        if (sameTenant) cancel(data,other,'ownerFirst','evsahibi');
      }
      approve(moved,creator,approvals);
      moved.invites.push(...['sms','email'].map(channel => ({to:role,channel,at:iso(),code:'TRK-' + random(6)})));
      Object.assign(party,{state:'sent',at:iso(),openedAt:party.openedAt || null,deadline:iso(Date.now() + (party.openedAt ? limits.answer : limits.open) * DAY)});
      Object.assign(moved,{status:'sent',sentAt:iso(),correction:null,shareApproved:owner && ownerShares(moved)});
      note(moved,'moveSent',creator);
      tell(data,moved,[role],'moveInvited',creator);
      return view(moved,creator);
    }),
    // The answers of the other side. A Mülk Sahibi also gives the account for the rent, and approves
    // the own part of the Hak Ediş when there is one.
    approve:call((data,id,role,approvals,iban) => {
      const {found,party} = answered(data,id,role), member = signedIn(data), other = roleIn(found,member);
      if (other && other !== role) fail('oneRole');
      if (!member.profiles[role]?.complete) fail('inviteProfile');
      if (role === 'evsahibi') {
        if (!rules.iban(iban)) fail('ibanInvalid');
        if (ownerShares(found) && !approvals.includes('hak-edis-payi')) fail('shareApproval');
        Object.assign(found,{iban:rules.iban(iban),shareApproved:ownerShares(found)});
      }
      Object.assign(party,{member:member.id,state:'approved',at:iso()});
      approve(found,role,['tasima-onayi-' + role,...approvals]);
      found.status = 'payment';
      note(found,'approved',role);
      tell(data,found,[found.creator],role === 'evsahibi' ? 'moveOwnerApproved' : 'moveTenantApproved',role);
      return view(found,role);
    }),
    // fields: what is wrong, by name. The form goes back to the one who filled it in.
    correct:call((data,id,role,{fields,note:text}) => {
      const {found,party} = answered(data,id,role);
      if (!fields.length || !text || fields.some(name => !correctable.includes(name))) fail('contractMoved');
      found.status = 'correction';
      found.correction = {by:role,to:found.creator,fields,note:text,at:iso()};
      found.corrections.push(found.correction);
      party.state = 'correction';
      note(found,'correctionAsked',role,{fields});
      tell(data,found,[found.creator],'moveCorrection',role);
      return view(found,role);
    }),
    refuse:call((data,id,role,text) => {
      const {found,party} = answered(data,id,role);
      if (!text) fail('contractMoved');
      Object.assign(party,{state:'rejected',at:iso()});
      cancel(data,found,'moveRejected',role,{text});
      return view(found,role);
    }),
    // The last step of the Kiracı. The card is checked and the contract becomes active. The first
    // rent is only charged at once when today is the day of payment.
    confirm:call((data,id,cardId,approvals) => {
      const {contract:moved,role} = mine(data,id), used = signedIn(data).cards.find(item => item.id === cardId);
      if (!moved.transfer || moved.status !== 'payment' || role !== 'kiraci' || !used) fail('contractMoved');
      if (paymentApprovals.some(name => !approvals.includes(name))) fail('approval');
      const {first,isToday,end} = charges(moved);
      if (data.failing) fail(isToday ? 'paymentFailed' : 'cardUnverified');
      approve(moved,role,approvals);
      Object.assign(moved,{status:'done',barcode:'GK' + random(16),end,payment:{at:iso(),first,card:{name:used.name,last:used.last},quote:quoteOf(moved)}});
      note(moved,'moveActive',role);
      tell(data,moved,['evsahibi','kiraci'],'moveActive',role);
      return view(moved,role);
    })
  };

  Object.assign(scope.services,{transfer});
})(...(typeof window !== 'undefined' ? [window.GK,window.GK] : [module.exports,(() => {
  const {services} = require('./contracts.js');
  module.exports.services = services;
  return {...require('../rules.js'),...require('../contract.js'),mock:require('./mock.js').mock};
})()]));
