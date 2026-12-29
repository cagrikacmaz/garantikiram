// The second half of the simulated services: rental contracts, invitations, cards, payments,
// properties and notices. Works on the data of mock.js and follows the same rules.
(function (scope, {config, show, demoData, contractRules, mock}) {
  const {call,look,fail,signedIn,activeRole,publicView,sendCode,codeState,useCode,stamp,copy} = mock;
  const {limits,today,endDate,dueDates,charges,rolesOf,ownerShares,quoteOf,hasDeposit,depositFault,canReactivate,nextStep,correctable,correctionGoesTo} = contractRules;
  const {addressOf} = scope.services;
  const DAY = 24 * 60 * 60 * 1000;
  const iso = (time = Date.now()) => new Date(time).toISOString();
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789';
  const random = (length,from = letters) => Array.from({length},() => from[Math.floor(Math.random() * from.length)]).join('');
  const OPEN = ['ready','sent','correction','payment'];

  // Who is who. An invited person is known by the contact the invitation went to, until the answer.
  const holds = (party,member) => party.member
    ? party.member === member.id
    : ['phone','email'].some(channel => party[channel] && member[channel]?.verified && member[channel].value === party[channel]);
  const roleIn = (contract,member) => rolesOf(contract).find(role => holds(contract.parties[role],member));
  const visible = (contract,role) => role && (contract.creator === role || !['draft','ready'].includes(contract.status) && contract.parties[role].state !== 'none');
  const partyOf = (member,role) => ({
    name:role === 'emlakci' ? member.profiles.emlakci.companyName : member.firstName + ' ' + member.lastName,
    phone:member.phone?.verified ? member.phone.value : '',
    email:member.email?.verified ? member.email.value : '',
    member:member.id, state:'approved', at:iso(),
    ...(role === 'emlakci' ? {licence:member.profiles.emlakci.licence} : {})
  });
  const find = (data,id) => data.contracts.find(contract => contract.id === id) || fail('contractGone');
  // A contract of the signed-in member, with the role the member has in it.
  function mine(data,id) {
    const contract = find(data,id), role = roleIn(contract,signedIn(data));
    if (!visible(contract,role)) fail('contractGone');
    return {contract,role};
  }
  function started(data,id,...statuses) {
    const {contract,role} = mine(data,id);
    if (contract.creator !== role || !statuses.includes(contract.status)) fail('contractMoved');
    return contract;
  }
  // The same for a new contract. What is moved to GarantiKiram goes through transfers.js.
  function created(...input) {
    const contract = started(...input);
    if (contract.transfer) fail('contractMoved');
    return contract;
  }

  // The rent can become lower than the deposit or the commission that is already there.
  const commissionFits = ({commission,rent}) => !(commission > rent);
  const priced = contract => contract.payer && contract.rent && contract.deposit && !depositFault(contract) && commissionFits(contract);
  const approvedBy = (contract,role,id) => contract.approvals.some(item => item.id === id && item.role === role);

  // What happened, for the history of the contract and for the notices of the other parties.
  const note = (contract,key,role,values) => { contract.history.push({key,role,at:iso(),...values}); };
  function tell(data,contract,roles,key,by,values) {
    for (const role of roles) if (contract.parties[role] && role !== by) data.notices.push({contract:contract.id,role,key,by,at:iso(),...values});
  }

  // Invitations that were not opened or answered in time.
  mock.upkeep.push(data => {
    for (const contract of data.contracts) {
      // The sample contracts come without the amounts of their first payment.
      if (contract.payment && !contract.payment.quote) {
        contract.payment.quote = quoteOf(contract);
        contract.end = endDate(contract.start,contract.months);
      }
      if (contract.status === 'done' && contract.end < today()) contract.status = 'ended';
      if (contract.status !== 'sent') continue;
      const late = rolesOf(contract).map(role => contract.parties[role]).filter(({state,deadline}) => state !== 'approved' && deadline && deadline < iso());
      if (!late.length) continue;
      contract.status = 'expired';
      contract.expiredAt = late.map(({deadline}) => deadline).sort()[0];
      note(contract,'expired',null);
      tell(data,contract,[contract.creator],contract.transfer ? 'moveExpired' : 'expired');
    }
  });

  // What a page sees of a contract. Before an invitation is opened only who invites, and where to.
  // Names stay masked for an invited person until the approval, contacts always.
  function view(contract,role) {
    const own = contract.creator === role, party = contract.parties[role], creator = contract.parties[contract.creator];
    const place = contract.property && addressOf(contract.property);
    const maskedParty = item => item === creator && contract.creator === 'emlakci' || item.licence ? item.name : show.maskedName(item.name);
    const base = {
      id:contract.id, status:contract.status, creator:contract.creator, me:role, mine:own, at:contract.at,
      opened:own || Boolean(party.openedAt), state:party.state, deadline:party.deadline || null, next:nextStep(contract,role),
      invitedBy:maskedParty(creator), place:place?.short || '', ...(contract.transfer ? {transfer:true} : {}),
      ...(contract.cancelled ? {cancelled:{reason:contract.cancelled.reason,by:contract.cancelled.by}} : {})
    };
    if (!base.opened) return base;
    const open = own || party.state === 'approved';
    const {property,parties,history,invites,...rest} = copy(contract);
    return {
      ...rest, ...base, cancelled:rest.cancelled || null,
      property:place ? {path:property,...place} : null,
      end:contract.start && contract.months ? endDate(contract.start,contract.months) : null,
      ...(contract.transfer ? plan(contract) : {}),
      parties:Object.fromEntries(rolesOf(contract).map(id => {
        const item = contract.parties[id];
        return [id,{
          name:open || id === role ? item.name : maskedParty(item), state:item.state, at:item.at || null, licence:item.licence || '', kind:item.kind || '',
          phone:item.phone ? show.maskedPhone(item.phone) : '', email:item.email ? show.maskedEmail(item.email) : '',
          // What the creator typed, to continue a draft.
          ...(own && ['draft','ready',...(contract.transfer ? ['correction'] : [])].includes(contract.status) ? {typed:copy(item)} : {})
        }];
      })),
      history:open ? history : [],
      invites:own ? invites.map(({to,channel,at,code}) => ({to,channel,at,code,address:channel === 'email' ? show.maskedEmail(parties[to].email) : show.maskedPhone(parties[to].phone)})) : [],
      quote:priced(contract) ? quoteOf(contract) : null,
      ownerShares:ownerShares(contract),
      corrections:{list:contract.corrections,left:Math.max(0,limits.corrections - contract.corrections.filter(({by}) => by === role).length)}
    };
  }

  // The end of the term and the charges until then, for a contract that is moved here.
  function plan(contract) {
    if (!contract.payday || !contract.renewalDate) return {end:null,charge:null};
    const {first,dates,isToday,from,end} = charges(contract);
    return {end,charge:{first,isToday,from,count:dates.length,total:priced(contract) ? Math.round(dates.length * quoteOf(contract).monthlyPayment * 100) / 100 : null}};
  }

  // For the way in: where the member stands with the contracts of the active profile.
  mock.summary.of = (data,member) => {
    const role = activeRole(member);
    const own = data.contracts.filter(contract => roleIn(contract,member) === role && visible(contract,role));
    const open = own.filter(({status}) => ['draft',...OPEN].includes(status)).sort((a,b) => b.at.localeCompare(a.at));
    const waiting = open.find(contract => !/^wait/.test(nextStep(contract,role))) || open[0];
    return {
      done:own.some(({barcode}) => barcode),
      open:waiting ? {id:waiting.id,me:role,next:nextStep(waiting,role)} : null
    };
  };

  // Starts every invited party again, after a correction or a new invitation.
  function inviteAgain(contract) {
    for (const role of rolesOf(contract)) {
      const party = contract.parties[role];
      if (role === contract.creator) continue;
      Object.assign(party,{state:'sent',at:iso(),deadline:iso(Date.now() + (party.openedAt ? limits.answer : limits.open) * DAY)});
    }
    contract.shareApproved = false;
  }
  function cancel(data,contract,reason,by,values) {
    contract.status = 'cancelled';
    contract.cancelled = {reason,by,at:iso(),...values};
    contract.correction = null;
    note(contract,reason,by);
    tell(data,contract,rolesOf(contract).filter(role => role === contract.creator || contract.parties[role].state !== 'none'),reason,by,values);
  }
  const samePlace = (a,b) => a && b && a.join() === b.join();
  const running = (data,contract) => data.contracts.filter(other => other !== contract && OPEN.includes(other.status) && samePlace(other.property,contract.property));

  const FIELDS = ['property','replaces','agent','features','purpose','start','months','rent','payday','iban','deposit','commission','furnished','items','terms','ownTerm','payer'];
  const contract = {
    // Every contract of the member, the newest first. role: only the ones with this profile.
    list:look((data,role) => {
      const member = signedIn(data);
      return data.contracts.map(item => [item,roleIn(item,member)])
        .filter(([item,own]) => visible(item,own) && (!role || own === role))
        .map(([item,own]) => view(item,own)).sort((a,b) => b.at.localeCompare(a.at));
    }),
    get:look((data,id) => {
      const {contract:found,role} = mine(data,id);
      return view(found,role);
    }),
    // The Session_ID exists from this moment, also when the rest is never filled in.
    start:call((data,role) => {
      const member = signedIn(data);
      if (!['evsahibi','emlakci'].includes(role)) fail('tenantCannotStart');
      if (!member.profiles[role]?.complete) fail('profileNeeded');
      const id = 'SID-' + today().slice(0,4) + '-' + random(8,'0123456789');
      const draft = {
        id, creator:role, status:'draft', at:iso(), property:null, replaces:[],
        parties:{evsahibi:null,kiraci:null,emlakci:null,[role]:partyOf(member,role)},
        payer:null, corrections:[], correction:null, invites:[], approvals:[], history:[]
      };
      note(draft,'created',role);
      data.contracts.push(draft);
      member.role = role;
      return view(draft,role);
    }),
    // Keeps the answers of one step. parties: what is known about the invited people, null to remove.
    save:call((data,id,{parties = {},...fields}) => {
      const draft = created(data,id,'draft');
      for (const name of FIELDS) if (name in fields) draft[name] = fields[name];
      for (const [role,party] of Object.entries(parties)) if (role !== draft.creator) draft.parties[role] = party && {member:null,state:'none',...party};
      return view(draft,draft.creator);
    }),
    // Another profile of the same member goes on with the draft. The property and the parties of
    // the first one do not fit the second one.
    changeRole:call((data,id,role) => {
      const draft = created(data,id,'draft'), member = signedIn(data);
      if (!['evsahibi','emlakci'].includes(role) || !member.profiles[role]?.complete) fail('profileNeeded');
      Object.assign(draft,{creator:role,property:null,replaces:[],agent:null,commission:null,payer:null,parties:{evsahibi:null,kiraci:draft.parties.kiraci,emlakci:null,[role]:partyOf(member,role)}});
      member.role = role;
      return view(draft,role);
    }),
    // Contracts that are under way for a property.
    running:look((data,id,property) => running(data,{...find(data,id),property}).map(({id:other}) => other)),
    create:call((data,id,approvals) => {
      const draft = created(data,id,'draft'), owner = draft.creator === 'evsahibi', {kiraci,emlakci,evsahibi} = draft.parties;
      if (!draft.property || !kiraci || !evsahibi || !draft.start || !draft.months || !draft.payday || !draft.rent || !draft.deposit || emlakci && !draft.commission) fail('contractMissing');
      if (depositFault(draft)) fail(depositFault(draft));
      if (emlakci && !commissionFits(draft)) fail('commissionTooHigh');
      if (!draft.payer) fail('payerNeeded');
      if (owner && hasDeposit(draft) && !approvals.includes('depozito')) fail('depositApproval');
      if (owner && ownerShares(draft) && !approvals.includes('cekilme')) fail('withdrawalApproval');
      const others = running(data,draft);
      if (owner) for (const other of others) if (other.status !== 'payment' && roleIn(other,signedIn(data))) cancel(data,other,'replaced','evsahibi');
      Object.assign(draft,{status:'ready',commission:emlakci ? draft.commission : 0});
      draft.approvals.push(...stamp(approvals).map(item => ({...item,role:draft.creator})));
      note(draft,'completed',draft.creator);
      return view(draft,draft.creator);
    }),
    // picks: [{to, channel}], at least one channel for every invited party.
    send:call((data,id,picks) => {
      const ready = created(data,id,'ready');
      const invited = rolesOf(ready).filter(role => role !== ready.creator);
      if (invited.some(role => !picks.some(({to}) => to === role))) fail('inviteChannel');
      ready.invites.push(...picks.map(({to,channel}) => ({to,channel,at:iso(),code:'TRK-' + random(6)})));
      for (const role of invited) Object.assign(ready.parties[role],{state:'sent',at:iso(),openedAt:null,deadline:iso(Date.now() + limits.open * DAY)});
      Object.assign(ready,{status:'sent',sentAt:iso(),extension:null});
      note(ready,'sent',ready.creator);
      tell(data,ready,invited,'invited',ready.creator);
      return view(ready,ready.creator);
    }),
    // Also for a contract that is being moved here. Only who was invited hears about it.
    cancel:call((data,id) => {
      const open = started(data,id,'draft','ready','sent','correction');
      cancel(data,open,open.transfer ? 'moveStopped' : 'stopped',open.creator);
      return view(open,open.creator);
    }),
    // Once, within the days after it expired. The amounts are shown again before this.
    reactivate:call((data,id) => {
      const expired = created(data,id,'expired');
      if (!canReactivate(expired)) fail('contractMoved');
      if (running(data,expired).length) fail('contractRunning');
      Object.assign(expired,{status:'ready',reactivated:true,extension:null});
      note(expired,'reactivated',expired.creator);
      return view(expired,expired.creator);
    }),
    answerExtension:call((data,id,yes) => {
      const sent = created(data,id,'sent'), {extension} = sent;
      if (extension?.state !== 'asked') fail('contractMoved');
      extension.state = yes ? 'given' : 'refused';
      if (yes) {
        const party = sent.parties[extension.by], last = new Date(sent.sentAt).getTime() + limits.total * DAY;
        party.deadline = iso(Math.min(last,new Date(party.deadline).getTime() + limits.extra * DAY));
      }
      note(sent,yes ? 'extended' : 'notExtended',sent.creator);
      tell(data,sent,[extension.by],yes ? 'extended' : 'notExtended',sent.creator);
      return view(sent,sent.creator);
    }),
    // Accepted: everyone approves again. Refused: what was sent stays. approvals: the deposit text,
    // when the contract had no deposit before and the Mülk Sahibi has not approved it yet.
    answerCorrection:call((data,id,accept,approvals = []) => {
      const {contract:open,role} = mine(data,id), request = open.correction;
      if (open.status !== 'correction' || request.to !== role) fail('contractMoved');
      const {by,field,value} = request;
      if (accept && field === 'deposit' && role === 'evsahibi' && hasDeposit({deposit:value}) && !approvedBy(open,role,'depozito')) {
        if (!approvals.includes('depozito')) fail('depositApproval');
        open.approvals.push(...stamp(approvals).map(item => ({...item,role})));
      }
      open.corrections.push({...request,accepted:accept,answeredAt:iso()});
      open.correction = null;
      open.status = 'sent';
      if (accept) {
        open[field] = value;
        if (field === 'rent') {
          open.commission = Math.min(open.commission,value);
          if (depositFault(open)) open.deposit = {months:3};
        }
        inviteAgain(open);
      }
      else open.parties[by].state = 'sent';
      note(open,accept ? 'corrected' : 'notCorrected',role,{field});
      tell(data,open,accept ? rolesOf(open) : [by],accept ? 'corrected' : 'notCorrected',role,{field});
      return view(open,role);
    }),
    // The Mülk Sahibi who created the contract approves the own part of the Hak Ediş at the end.
    approveShare:call((data,id,approvals) => {
      const {contract:open,role} = mine(data,id);
      if (nextStep(open,role) !== 'share') fail('contractMoved');
      open.shareApproved = true;
      open.approvals.push(...stamp(approvals).map(item => ({...item,role})));
      note(open,'shareApproved',role);
      return view(open,role);
    })
  };

  // The page behind the link of an invitation. It also opens for people who are not members.
  const accessKey = (id,role) => id + ' ' + role;
  function guest(data,id,role) {
    const found = data.contracts.find(item => item.id === id), party = found?.parties[role];
    if (!party || role === found.creator || party.state === 'none') fail('contractGone');
    const member = data.members.find(item => item.id === data.session);
    return {found,party,member,known:Boolean(member && roleIn(found,member) === role) || data.access.includes(accessKey(id,role))};
  }
  function answering(data,id,role) {
    const {found,party,member,known} = guest(data,id,role);
    if (!known || !party.openedAt) fail('contractGone');
    if (found.status === 'expired') fail('inviteExpired');
    if (found.status !== 'sent' || party.state !== 'sent') fail('contractMoved');
    return {found,party,member};
  }
  function answeringNew(...input) {
    const answer = answering(...input);
    if (answer.found.transfer) fail('contractMoved');
    return answer;
  }
  const invitation = {
    // Safe to show to anyone who has the link.
    peek:look((data,id,role) => {
      const {found,party,known} = guest(data,id,role);
      return {status:found.status,state:party.state,by:show.maskedName(found.parties[found.creator].name),opened:Boolean(party.openedAt),known,...(found.transfer ? {transfer:true} : {})};
    }),
    // After the notice about personal data. Someone who is signed in with the invited contact goes
    // on, everyone else gets a code there. Returns the code, or nothing.
    open:call((data,id,role) => {
      const {found,party,known} = guest(data,id,role);
      if (found.status === 'expired') fail('inviteExpired');
      if (!known) return sendCode(data,'invite',party.phone ? {channel:'phone',value:party.phone} : {channel:'email',value:party.email},{invite:[id,role]});
      opened(data,found,role);
      return null;
    }),
    confirm:call((data,typed) => {
      let code;
      try { code = useCode(data,'invite',typed); }
      catch (error) { fail(error.code === 'codeWrong' ? 'codeInvite' : error.code,{left:error.left}); }
      const [id,role] = code.invite;
      data.access.push(accessKey(id,role));
      opened(data,find(data,id),role);
      return {id,role};
    }),
    get:look((data,id,role) => {
      const {found,party,known} = guest(data,id,role);
      if (!known || !party.openedAt) fail('contractGone');
      return view(found,role);
    }),
    // Needs a member with the finished profile of the invited role.
    approve:call((data,id,role,approvals) => {
      const {found,party} = answeringNew(data,id,role), member = signedIn(data), other = roleIn(found,member);
      if (other && other !== role) fail('oneRole');
      if (!member.profiles[role]?.complete) fail('inviteProfile');
      if (role === 'evsahibi' && hasDeposit(found) && !approvals.includes('depozito')) fail('depositApprovalInvited');
      if (role === 'evsahibi' && ownerShares(found) && !approvals.includes('hak-edis-payi')) fail('shareApproval');
      Object.assign(party,{member:member.id,state:'approved',at:iso()});
      if (role === 'emlakci') party.licence = member.profiles.emlakci.licence;
      if (role === 'evsahibi') {
        found.shareApproved = ownerShares(found);
        found.iban = member.profiles.evsahibi.iban;
        for (const same of running(data,found)) if (same.status !== 'payment' && roleIn(same,member)) cancel(data,same,'replaced','evsahibi');
      }
      found.approvals.push(...stamp(approvals).map(item => ({...item,role})));
      note(found,'approved',role);
      tell(data,found,[found.creator],'approved',role);
      if (rolesOf(found).every(item => found.parties[item].state === 'approved')) {
        found.status = 'payment';
        note(found,'allApproved',null);
        tell(data,found,rolesOf(found).filter(item => item !== 'emlakci'),'allApproved');
      }
      return view(found,role);
    }),
    // reason: rejected or notMine. Both close the contract.
    refuse:call((data,id,role,reason) => {
      const {found,party} = answeringNew(data,id,role);
      Object.assign(party,{state:reason,at:iso()});
      cancel(data,found,reason,role);
      return view(found,role);
    }),
    correct:call((data,id,role,{field,value,note:text = ''}) => {
      const {found,party} = answeringNew(data,id,role);
      const own = found.corrections.filter(({by}) => by === role), since = days => own.filter(({at}) => Date.now() - new Date(at) < days * DAY).length;
      if (!correctable(found,role).includes(field)) fail('contractMoved');
      if (own.length >= limits.corrections) fail('correctionLimit');
      if (since(1)) fail('correctionToday');
      if (since(7) >= limits.correctionsPerWeek) fail('correctionWeek');
      if (field === 'commission' && value > found.rent) fail('commissionTooHigh');
      if (field === 'deposit' && depositFault({deposit:value,rent:found.rent})) fail(depositFault({deposit:value,rent:found.rent}));
      found.status = 'correction';
      found.correction = {by:role,to:correctionGoesTo(found,field),field,value,note:text,at:iso()};
      party.state = 'correction';
      note(found,'correctionAsked',role,{field});
      tell(data,found,[found.correction.to],'correctionAsked',role,{field});
      return view(found,role);
    }),
    // Once, for the Kiracı. The creator of the contract answers.
    extend:call((data,id,role) => {
      const {found} = answeringNew(data,id,role);
      if (role !== 'kiraci' || found.extension) fail('contractMoved');
      found.extension = {by:role,state:'asked',at:iso()};
      note(found,'extensionAsked',role);
      tell(data,found,[found.creator],'extensionAsked',role);
      return view(found,role);
    })
  };
  function opened(data,found,role) {
    const party = found.parties[role];
    if (party.openedAt) return;
    Object.assign(party,{openedAt:iso(),deadline:iso(Date.now() + limits.answer * DAY)});
    note(found,'opened',role);
  }

  // GarantiPay. A card number is only compared with the sample cards, no other card is accepted.
  // What stays is the masked number of the sample card and the name the member gives it.
  const card = {
    list:look(data => copy(signedIn(data).cards)),
    add:call((data,{holder,number,name}) => {
      const member = signedIn(data), sample = demoData.cards.find(item => item.number === number);
      const tries = data.tries['kart ' + member.id] ||= {count:0};
      if (!sample) fail('cardSampleOnly');
      if (data.failing || !sample.valid) fail(++tries.count >= 3 ? 'cardUnverified' : 'cardUnusable');
      const plain = text => text.trim().replace(/\s+/g,' ').toLocaleUpperCase('tr');
      if (plain(holder) !== plain(member.firstName + ' ' + member.lastName)) fail('cardOwner');
      const last = sample.number.slice(-4);
      if (member.cards.some(item => item.last === last)) fail('cardKnown');
      member.cards.push({id:'kart-' + random(6),name:name.trim() || 'Kira kartım',last,brand:sample.brand,until:sample.until});
      member.card = 'yes';
      delete data.tries['kart ' + member.id];
      return copy(member.cards);
    }),
    rename:call((data,id,name) => {
      const {cards} = signedIn(data);
      (cards.find(item => item.id === id) || fail('contractGone')).name = name;
      return copy(cards);
    }),
    // The first card is the default one, the others follow in this order.
    first:call((data,id) => {
      const {cards} = signedIn(data), at = cards.findIndex(item => item.id === id);
      if (at > 0) cards.unshift(...cards.splice(at,1));
      return copy(cards);
    }),
    remove:call((data,id) => {
      const member = signedIn(data);
      const paying = data.contracts.some(item => item.status === 'done' && item.parties.kiraci.member === member.id);
      if (paying && member.cards.length === 1) fail('cardInUse');
      member.cards = member.cards.filter(item => item.id !== id);
      return copy(member.cards);
    })
  };

  const payment = {
    // The approvals of the payment form, before the bank page opens.
    approve:call((data,id,approvals) => {
      const {contract:open,role} = mine(data,id);
      if (nextStep(open,role) !== 'pay') fail('contractMoved');
      open.paymentApproved = true;
      open.approvals = [...open.approvals.filter(item => !approvals.includes(item.id) || item.role !== role),...stamp(approvals).map(item => ({...item,role}))];
      return view(open,role);
    }),
    // The contract is complete and gets its barcode number when the first payment is taken.
    pay:call((data,id,cardId) => {
      const {contract:open,role} = mine(data,id), {cards} = signedIn(data), used = cards.find(item => item.id === cardId);
      if (nextStep(open,role) !== 'pay' || !open.paymentApproved || !used) fail('contractMoved');
      if (data.failing) fail('paymentFailed');
      Object.assign(open,{
        status:'done', barcode:'GK' + random(16), end:endDate(open.start,open.months),
        payment:{at:iso(),card:{name:used.name,last:used.last},quote:quoteOf(open)}
      });
      note(open,'paid',role);
      tell(data,open,rolesOf(open),'paid',role);
      return view(open,role);
    }),
    // Kira Ödemelerim: what was paid so far, the newest first, and the next one.
    list:look((data,role) => {
      const member = signedIn(data), rows = [], next = [];
      for (const item of data.contracts.filter(found => found.payment && roleIn(found,member) === role)) {
        const {quote} = item.payment, row = {contract:item.id,place:addressOf(item.property).text,rent:item.rent,payer:item.payer};
        // A new contract starts with a payment that also has the deposit and the commission in it.
        if (!item.transfer) rows.push({...row,date:item.payment.at.slice(0,10),first:true,share:role === 'kiraci' ? quote.tenantService : quote.ownerService,total:role === 'kiraci' ? quote.firstPayment : quote.deposit + quote.ownerFirstRent});
        const monthly = {...row,share:role === 'kiraci' ? quote.tenantMonthlyService : quote.ownerMonthlyService,total:role === 'kiraci' ? quote.monthlyPayment : quote.ownerMonthlyRent};
        const dates = item.transfer ? charges(item).dates : dueDates(item);
        rows.push(...dates.filter(date => date <= today()).map(date => ({...monthly,date})));
        const coming = dates.find(date => date > today());
        if (coming && item.status === 'done') next.push({...monthly,date:coming});
      }
      return {rows:rows.sort((a,b) => b.date.localeCompare(a.date)),next:next.sort((a,b) => a.date.localeCompare(b.date))};
    }),
    // Komisyonlarım. The money moves on when the invoice of the Emlakçı is checked.
    commissions:look(data => {
      const member = signedIn(data);
      return data.contracts.filter(found => found.payment && roleIn(found,member) === 'emlakci')
        .map(({id,payment:{at,quote},property}) => ({contract:id,date:at.slice(0,10),place:addressOf(property).text,net:quote.commission,vat:quote.commissionVat,total:quote.commissionTotal}));
    })
  };

  // The document of a completed contract. Here the page is printed by the browser, the real service
  // returns a file. GarantiKiram Hak Edişi is not part of the contract, so it is left out.
  const documents = {
    get:look((data,id) => {
      const {contract:done,role} = mine(data,id);
      // A moved contract keeps the document it was signed with.
      if (!done.barcode || done.transfer) fail('contractGone');
      const {property,quote,payer,payment:paid,parties,...rest} = view(done,role);
      return {
        ...rest, property, deposit:{...done.deposit,total:quote.deposit}, paidAt:paid.at,
        parties:rolesOf(done).map(id => ({role:id,name:done.parties[id].name,licence:done.parties[id].licence || '',approvedAt:done.parties[id].at}))
      };
    }),
    download:async () => { print(); }
  };

  // Mülklerim and Portföyüm. An Emlakçı needs the authority of the Mülk Sahibi for each property.
  const codeOf = path => addressOf(path).code;
  const property = {
    add:call((data,role,details) => {
      const member = signedIn(data), profile = member.profiles[role]?.complete ? member.profiles[role] : fail('profileNeeded');
      const list = role === 'emlakci' ? profile.portfolio ||= [] : profile.properties ||= [];
      if (list.some(item => samePlace(item.address,details.address))) fail('propertyKnown');
      list.push({...details,at:iso(),...(role === 'emlakci' ? {state:'asked'} : {})});
      return publicView(data,member);
    }),
    // Authority an Emlakçı asks for, seen by the Mülk Sahibi.
    requests:look(data => {
      const member = signedIn(data);
      if (!member.profiles.evsahibi?.complete) return [];
      return data.members.flatMap(agent => (agent.profiles.emlakci?.portfolio || []).filter(({state,owner}) => state === 'asked' && holds(owner,member))
        .map(({address,at}) => ({agent:agent.id,name:agent.profiles.emlakci.companyName,address,at,known:(member.profiles.evsahibi.properties || []).some(item => samePlace(item.address,address))})));
    }),
    answer:call((data,agentId,address,yes) => {
      const member = signedIn(data), agent = data.members.find(item => item.id === agentId);
      const item = agent?.profiles.emlakci?.portfolio?.find(entry => samePlace(entry.address,address) && holds(entry.owner,member)) || fail('contractGone');
      if (yes && !(member.profiles.evsahibi.properties || []).some(entry => samePlace(entry.address,address))) fail('propertyUnknown');
      Object.assign(item,{state:yes ? 'authorised' : 'refused',at:iso()});
      data.notices.push({member:agent.id,role:'emlakci',key:yes ? 'authorised' : 'notAuthorised',place:addressOf(address).text,at:iso()});
      return publicView(data,member);
    }),
    // The Mülk Sahibi gives the authority without being asked, or takes it back.
    agents:look((data,address) => {
      const member = signedIn(data);
      return data.members.flatMap(agent => (agent.profiles.emlakci?.portfolio || []).filter(item => item.state === 'authorised' && samePlace(item.address,address) && holds(item.owner,member))
        .map(() => ({id:agent.id,name:agent.profiles.emlakci.companyName})));
    }),
    grant:call((data,address,licence) => {
      const member = signedIn(data), agent = data.members.find(item => item.profiles.emlakci?.complete && item.profiles.emlakci.licence === licence) || fail('agentNotMember');
      const list = agent.profiles.emlakci.portfolio ||= [], known = list.find(item => samePlace(item.address,address));
      const owner = {name:member.firstName + ' ' + member.lastName,phone:member.phone?.value || '',email:member.email?.value || '',member:member.id};
      if (known) Object.assign(known,{owner,state:'authorised',at:iso()});
      else list.push({address,owner,state:'authorised',at:iso()});
      data.notices.push({member:agent.id,role:'emlakci',key:'authorised',place:addressOf(address).text,at:iso()});
      return publicView(data,member);
    }),
    revoke:call((data,address,agentId) => {
      const member = signedIn(data), agent = data.members.find(item => item.id === agentId);
      const item = agent?.profiles.emlakci?.portfolio?.find(entry => samePlace(entry.address,address) && holds(entry.owner,member)) || fail('contractGone');
      item.state = 'refused';
      data.notices.push({member:agent.id,role:'emlakci',key:'notAuthorised',place:addressOf(address).text,at:iso()});
      return publicView(data,member);
    }),
    // Registered Emlakçı list: document number, tax number, name or phone, from three characters on.
    findAgents:call((data,text) => {
      const words = text.trim().toLocaleLowerCase('tr'), numbers = text.replace(/\D/g,'');
      if (words.length < 3) return [];
      const members = data.members.filter(({profiles}) => profiles.emlakci?.complete).map(({phone,email,firstName,lastName,profiles:{emlakci}}) => ({
        name:emlakci.companyName, person:firstName + ' ' + lastName, licence:emlakci.licence, taxNumber:emlakci.taxNumber, phone:phone?.value || '', email:email?.value || ''
      }));
      return [...members,...demoData.agents.filter(({licence}) => !members.some(item => item.licence === licence))].filter(item =>
        [item.name,item.person].some(name => name.toLocaleLowerCase('tr').includes(words)) || numbers.length > 2 && [item.licence,item.taxNumber,item.phone].some(value => value.includes(numbers)));
    })
  };

  // Bildirimlerim, for one profile.
  const notice = {
    list:look((data,role) => {
      const member = signedIn(data), seen = member.noticesSeen?.[role] || '';
      return data.notices.filter(item => item.role === role && (item.member
        ? item.member === member.id
        : data.contracts.some(found => found.id === item.contract && roleIn(found,member) === role && visible(found,role)))).map(item => {
        const found = data.contracts.find(({id}) => id === item.contract);
        return {...item,isNew:item.at > seen,place:item.place || found?.property && addressOf(found.property).short || '',name:item.by && found ? found.parties[item.by].name : ''};
      }).sort((a,b) => b.at.localeCompare(a.at));
    }),
    seen:look((data,role) => { (signedIn(data).noticesSeen ||= {})[role] = iso(); })
  };

  // For the presenter tools: the other people of a contract and the page that waits for them.
  scope.services.demo.others = look((data,id) => {
    const found = data.contracts.find(item => item.id === id);
    if (!found || ['draft','ready'].includes(found.status)) return [];
    const current = data.members.find(item => item.id === data.session), own = current && roleIn(found,current);
    return rolesOf(found).filter(role => role !== own && visible(found,role)).map(role => {
      const party = found.parties[role], member = data.members.find(item => holds(party,item));
      return {role,name:party.name,member:member?.id || null,next:nextStep(found,role)};
    });
  });

  Object.assign(scope.services,{contract,invitation,card,payment,document:documents,property,notice});
  // For transfers.js only.
  mock.desk = {OPEN,iso,random,roleIn,partyOf,mine,started,answering,accessKey,view,note,tell,cancel,samePlace};
})(...(typeof window !== 'undefined' ? [window.GK,window.GK] : [module.exports,(() => {
  const core = require('./mock.js');
  module.exports.services = core.services;
  return {...require('../config.js'),...require('../rules.js'),...require('../contract.js'),...require('./demo-data.js'),mock:core.mock};
})()]));
