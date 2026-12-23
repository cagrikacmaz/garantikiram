// Stand-in for every service the site will talk to: membership, codes by SMS and e-mail, Garanti
// BBVA, Google and Apple sign-in, UAVT addresses and the IBAN check. Rental contracts, cards and
// payments are in contracts.js, next to this file. The pages only call window.GK.services, so the
// real site replaces this folder. Every function returns a promise.
// A failed call throws a ServiceError; its code is a key of content/messages.js.
//
// Everything stays in this browser, under one localStorage key. Nothing is sent anywhere.
(function (scope, {config, rules, show, demoData}) {
  const KEY = 'gk-demo', VERSION = 3;
  const SECOND = 1000, MINUTE = 60 * SECOND;
  const CODE = {life:180 * SECOND, resend:60 * SECOND, attempts:3, sends:5};
  const LOCK = {after:5, warnAt:3, time:15 * MINUTE};
  const TYPES = ['kiraci','emlakci','evsahibi'];
  // Asked once, shared by all profiles of a member.
  const PERSONAL = ['identity','address','customer','card'];

  class ServiceError extends Error {
    constructor(code,details) {
      super(code);
      this.code = code;
      Object.assign(this,details);
    }
  }
  const fail = (code,details) => { throw new ServiceError(code,details); };

  // Storage
  const copy = value => JSON.parse(JSON.stringify(value));
  const inDays = days => new Date(Date.now() + days * 24 * 60 * MINUTE).toISOString();
  const fresh = () => ({
    version:VERSION, session:null, code:null, reset:null, message:null, tries:{}, failing:false, access:[],
    ...(config.flags.demoHelpers
      ? {
          members:copy(demoData.members).map(member => ({links:{},marketing:{},approvals:[],cards:[],...member,password:fingerprint(demoData.password)})),
          contracts:copy(demoData.contracts(inDays)),
          notices:copy(demoData.notices(inDays))
        }
      : {members:[],contracts:[],notices:[]})
  });
  function read() {
    let data = null;
    try { data = JSON.parse(localStorage.getItem(KEY)); } catch {}
    return data && data.version === VERSION ? data : fresh();
  }
  function write(data) {
    try { localStorage.setItem(KEY,JSON.stringify(data)); } catch { fail('storageOff'); }
  }
  // Reads, works and writes back, also when the work fails.
  const upkeep = [];
  function run(work,input) {
    const data = read();
    for (const task of upkeep) task(data);
    try { return work(data,...input); } finally { write(data); }
  }
  // A call waits like a request would. A look is what a page asks for while it opens.
  const call = work => async (...input) => {
    await new Promise(done => setTimeout(done,typeof window === 'undefined' ? 0 : 350));
    return run(work,input);
  };
  const look = work => async (...input) => run(work,input);
  // Enough to compare two passwords. The typed password is not kept.
  function fingerprint(text) {
    let sum = 0;
    for (const letter of text) sum = (Math.imul(sum,31) + letter.codePointAt(0)) | 0;
    return sum;
  }

  // Counts wrong passwords. The fifth one closes the way in for a while.
  function checkPassword(data,key,right,first = 'signIn') {
    let tries = data.tries[key] || {count:0,until:0};
    if (tries.until > Date.now()) fail('signInLocked');
    if (right && !data.failing) {
      delete data.tries[key];
      return;
    }
    if (tries.until) tries = {count:0,until:0};
    tries.count++;
    if (tries.count >= LOCK.after) tries.until = Date.now() + LOCK.time;
    data.tries[key] = tries;
    fail(tries.until ? 'signInLocked' : tries.count >= LOCK.warnAt ? 'signInPassword' : first);
  }

  // Members
  const findBy = (data,{channel,value},verified = true) => data.members.find(member => member[channel]?.value === value && member[channel].verified === verified);
  const signedIn = data => data.members.find(member => member.id === data.session) || fail('signedOut');
  const newId = () => 'uye-' + Date.now().toString(36) + Math.random().toString(36).slice(2,6);
  const stamp = ids => ids.map(id => ({id,at:new Date().toISOString()}));
  function progress(data,member) {
    const [joined,chosen,complete,paid] = config.profileProgress;
    const profiles = Object.values(member.profiles);
    // A contract that was moved here can still wait for its first charge.
    const charged = payment => payment && !(payment.first > new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString());
    if (data.contracts.some(({payment,parties}) => charged(payment) && Object.values(parties).some(party => party?.member === member.id))) return paid;
    if (profiles.some(profile => profile.complete)) return complete;
    return profiles.length ? chosen : joined;
  }
  // The profile the member works with. The last chosen one, unless only another one is finished.
  const activeRole = member => member.profiles[member.role]?.complete ? member.role : TYPES.find(type => member.profiles[type]?.complete) || member.role;
  // What the pages see of a member. contracts.js adds where the member stands with the contracts.
  const summary = {of:null};
  function publicView(data,member) {
    const {password, ...rest} = copy(member);
    return {...rest,hasPassword:password !== null,progress:progress(data,member),active:activeRole(member),rentals:summary.of?.(data,member) || null};
  }

  // Codes
  function sendCode(data,purpose,{channel,value},details = {}) {
    const previous = data.code;
    const same = previous && previous.purpose === purpose && previous.value === value;
    const recent = same ? previous.sent.filter(at => Date.now() - at < 60 * MINUTE) : [];
    if (recent.length >= CODE.sends) fail('codeLimit');
    data.code = {purpose,channel,value,attempts:CODE.attempts,sent:[...recent,Date.now()],...details};
    return codeState(data.code);
  }
  const codeState = code => ({
    purpose:code.purpose,
    channel:code.channel,
    to:code.channel === 'phone' ? show.maskedPhone(code.value) : show.maskedEmail(code.value),
    expiresAt:code.sent.at(-1) + CODE.life,
    resendAt:code.sent.at(-1) + CODE.resend,
    attempts:code.attempts
  });
  // Any six digits pass here.
  function useCode(data,purpose,typed) {
    const code = data.code;
    if (!code || code.purpose !== purpose || Date.now() > code.sent.at(-1) + CODE.life) fail('codeExpired');
    if (!code.attempts) fail('codeAttempts');
    if (data.failing || !/^\d{6}$/.test(typed)) {
      code.attempts--;
      fail(code.attempts ? 'codeWrong' : 'codeAttempts',{left:code.attempts});
    }
    data.code = null;
    return code;
  }

  const member = {
    // The signed-in member, or null. Does not wait: every page asks for it.
    async current() {
      const data = read();
      for (const task of upkeep) task(data);
      const found = data.members.find(item => item.id === data.session);
      return found ? publicView(data,found) : null;
    },
    // form: firstName, lastName, channel, value, password, marketing, role, approvals
    signUp:call((data,{password,...form}) => sendCode(data,'signUp',form,{form:{...form,password:fingerprint(password)}})),
    // Whether the contact already had a member is only told to someone who has its code.
    confirmSignUp:call((data,typed) => {
      const {form} = useCode(data,'signUp',typed);
      if (findBy(data,form)) return {existing:true,channel:form.channel};
      data.members.push({
        id:newId(), firstName:form.firstName, lastName:form.lastName, role:form.role, password:form.password,
        phone:null, email:null, [form.channel]:{value:form.value,verified:true},
        links:{}, marketing:{[form.channel]:form.marketing}, approvals:stamp(form.approvals),
        card:null, cards:[], customer:null, identity:null, address:null, profiles:{}
      });
      return {existing:false,channel:form.channel};
    }),
    // Wrong password and unknown contact count and answer the same way.
    signIn:call((data,contact,password) => {
      const found = findBy(data,contact);
      if (!found && findBy(data,contact,false)) fail('signInUnverified');
      checkPassword(data,contact.value,found && found.password === fingerprint(password));
      if (found.links.garanti) fail('signInWithGaranti');
      const channel = found.phone?.verified ? 'phone' : 'email';
      return sendCode(data,'signIn',{channel,value:found[channel].value},{member:found.id});
    }),
    confirmSignIn:call((data,typed) => {
      data.session = useCode(data,'signIn',typed).member;
      return publicView(data,signedIn(data));
    }),
    resendCode:call(data => {
      const {purpose,channel,value,sent,attempts,...details} = data.code || fail('codeExpired');
      return sendCode(data,purpose,{channel,value},details);
    }),
    // A code that was sent before the page was reloaded.
    async pendingCode(purpose) {
      const {code} = read();
      return code && code.purpose === purpose && Date.now() < code.sent.at(-1) + CODE.life ? codeState(code) : null;
    },
    // Resolves the same way for every contact. Only the message that is sent differs.
    requestReset:call((data,contact) => {
      const found = findBy(data,contact);
      data.reset = found ? found.id : null;
      data.message = found ? 'resetLink' : findBy(data,contact,false) ? 'none' : contact.channel === 'phone' ? 'unknownPhone' : 'unknownEmail';
    }),
    resetPassword:call((data,password) => {
      const found = data.members.find(item => item.id === data.reset) || fail('signIn');
      found.password = fingerprint(password);
      delete data.tries[found.phone?.value];
      delete data.tries[found.email?.value];
      data.reset = data.message = data.session = null;
    }),
    signOut:call(data => { data.session = null; }),
    // The session goes on after a pause.
    unlock:call((data,password) => {
      const current = signedIn(data);
      checkPassword(data,'oturum ' + current.id,current.password === fingerprint(password),'signInPassword');
    }),
    // hasCard: true or false. wantsOffer: whether the bank may offer one.
    answerCard:call((data,hasCard,wantsOffer) => {
      const current = signedIn(data);
      current.card = hasCard ? 'yes' : wantsOffer ? 'applied' : 'waiting';
      if (current.card === 'applied') current.lead = 'LD-' + Date.now().toString(36).toUpperCase();
      return publicView(data,current);
    }),
    // Marketing messages only. choices: phone and email, true or false.
    setMarketing:call((data,choices) => {
      const current = signedIn(data);
      Object.assign(current.marketing,choices);
      current.marketingAt = new Date(Date.now()).toISOString();
      return publicView(data,current);
    }),
    // The channel that was not used for membership.
    addContact:call((data,contact) => {
      const current = signedIn(data), owner = findBy(data,contact);
      if (owner && owner !== current) fail('contactTaken');
      if (!current[contact.channel]?.verified) current[contact.channel] = {value:contact.value,verified:false};
      return sendCode(data,'contact',contact,{member:current.id});
    }),
    confirmContact:call((data,typed) => {
      const {channel,value} = useCode(data,'contact',typed);
      const current = signedIn(data);
      current[channel] = {value,verified:true};
      return publicView(data,current);
    })
  };

  // Garanti BBVA, Google and Apple. "account" picks which sample account comes back.
  const provider = {
    connect:call((data,name,account = 'new') => {
      if (data.failing) fail(name === 'garanti' ? 'garantiFailed' : 'connection');
      const given = demoData.accounts[name][account];
      const linked = data.members.find(item => item.links[name] === given.subject);
      if (linked) {
        data.session = linked.id;
        return {status:'signedIn',member:publicView(data,linked)};
      }
      const owner = findBy(data,{channel:'email',value:given.email}) || (given.phone && findBy(data,{channel:'phone',value:given.phone}));
      data.connecting = {name,account,member:owner ? owner.id : null};
      return {status:owner ? 'match' : 'new',account:copy(given)};
    }),
    // A known member confirms the link with the password.
    match:call((data,password,approvals = []) => {
      const {name,account,member:id} = data.connecting || fail('connection');
      const found = data.members.find(item => item.id === id), given = demoData.accounts[name][account];
      if (!found || data.failing || found.password !== fingerprint(password)) fail('signInPassword');
      if (given.nationalId && found.identity && found.identity.nationalId !== given.nationalId) fail('garantiFailed');
      found.links[name] = given.subject;
      found.approvals.push(...stamp(approvals));
      data.session = found.id;
      data.connecting = null;
      return publicView(data,found);
    }),
    // Without a password there would be no way left to sign in.
    disconnect:call((data,name) => {
      const current = signedIn(data);
      if (current.password === null) fail('passwordFirst');
      delete current.links[name];
      return publicView(data,current);
    }),
    signUp:call((data,{firstName,lastName,marketing,approvals,role}) => {
      const {name,account} = data.connecting || fail('connection');
      const given = demoData.accounts[name][account], bank = name === 'garanti';
      const created = {
        id:newId(), firstName, lastName, role, password:null,
        phone:given.phone ? {value:given.phone,verified:true} : null,
        email:{value:given.email,verified:true},
        links:{[name]:given.subject}, marketing, approvals:stamp(approvals),
        // The bank also tells whether there is a credit card.
        card:bank ? 'yes' : null, cards:[], customer:bank ? true : null,
        identity:bank ? {nationalId:given.nationalId,birthDate:given.birthDate,gender:null,source:'garanti'} : null,
        address:null, profiles:{}
      };
      data.members.push(created);
      data.session = created.id;
      data.connecting = null;
      return publicView(data,created);
    })
  };


  // UAVT: the choices of the next level for the levels picked so far, then the code of the address.
  const address = {
    async options(path) {
      let level = demoData.places;
      for (const name of path) level = Array.isArray(level) ? demoData.units : level[name];
      return Array.isArray(level) ? [...level] : Object.keys(level);
    },
    find:call((data,path) => data.failing ? fail('addressNotFound') : addressOf(path))
  };
  function addressOf(path) {
    const [city,district,quarter,street,building,unit] = path;
    let sum = 0;
    for (const letter of path.join('')) sum = (sum * 31 + letter.codePointAt(0)) % 9000000000;
    return {
      code:String(1000000000 + sum),
      text:quarter + ', ' + street + ' No: ' + building + ' D: ' + unit + ', ' + district + ' / ' + city,
      short:district + ' / ' + city
    };
  }

  const bank = {
    checkIban:call((data,code) => {
      if (!rules.iban(code)) fail('ibanInvalid');
      if (data.failing) fail('ibanName');
    })
  };

  const profile = {
    // One profile of each type.
    choose:call((data,type) => {
      const current = signedIn(data);
      if (!TYPES.includes(type)) fail('choose');
      if (current.profiles[type]?.complete) fail('profileExists');
      current.profiles[type] ||= {complete:false};
      current.role = type;
      return publicView(data,current);
    }),
    // Goes on with another finished profile.
    use:call((data,type) => {
      const current = signedIn(data);
      if (!current.profiles[type]?.complete) fail('choose');
      current.role = type;
      return publicView(data,current);
    }),
    // Keeps the answers of one step, so an unfinished profile can be continued.
    save:call((data,type,fields) => {
      const current = signedIn(data);
      for (const [name,value] of Object.entries(fields)) (PERSONAL.includes(name) ? current : current.profiles[type])[name] = value;
      return publicView(data,current);
    }),
    // What the member typed in counts, it is not checked anywhere.
    complete:call((data,type,approvals = []) => {
      const current = signedIn(data), draft = current.profiles[type];
      if (data.failing) fail('connection');
      if (draft.licence && data.members.some(other => other !== current && other.profiles.emlakci?.complete && other.profiles.emlakci.licence === draft.licence)) fail('licenceTaken');
      current.approvals.push(...stamp(approvals));
      Object.assign(draft,{complete:true,at:new Date().toISOString()});
      return publicView(data,current);
    })
  };

  // Bize Ulaşın. Kept here instead of being sent.
  const contact = {
    send:call((data,form) => {
      if (data.failing) fail('connection');
      const reference = 'BU-' + String(Date.now()).slice(-8);
      (data.requests ||= []).push({reference,member:data.session,...form,approvals:stamp(form.approvals),at:new Date().toISOString()});
      return {reference};
    })
  };

  // For the presenter tools only.
  const demo = {
    async state() {
      const {failing,message,session} = read();
      return {failing,message,session};
    },
    async setFailing(on) { write({...read(),failing:on}); },
    // role: which profile to open, when it matters.
    async enter(id,role) {
      const data = read();
      data.session = id;
      const current = signedIn(data);
      if (role) current.role = role;
      write(data);
      return publicView(data,current);
    },
    async reset() { try { localStorage.removeItem(KEY); } catch {} }
  };

  scope.services = {member,provider,address,addressOf,bank,profile,contact,demo};
  // For contracts.js only.
  scope.mock = {call,look,fail,signedIn,activeRole,publicView,sendCode,codeState,useCode,stamp,copy,read,write,upkeep,summary};
})(...(typeof window !== 'undefined' ? [window.GK,window.GK] : [module.exports,{...require('../config.js'),...require('../rules.js'),...require('./demo-data.js')}]));
