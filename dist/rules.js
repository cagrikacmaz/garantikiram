// Rules for typed values and how they are shown. No interface code, so the same file runs
// in the browser and in Node.
(function (scope) {
  const digits = text => String(text).replace(/\D/g,'');

  // Returns the value in one standard form, or null when it does not follow the rule.
  const phone = text => {
    const number = digits(text).replace(/^(?:00)?90(?=5)/,'').replace(/^5/,'05');
    return /^05\d{9}$/.test(number) ? number : null;
  };
  const email = text => {
    const address = String(text).trim().toLowerCase();
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(address) ? address : null;
  };
  // Sign-in takes either of the two.
  const contact = text => {
    const channel = String(text).includes('@') ? 'email' : 'phone';
    const value = {phone,email}[channel](text);
    return value && {channel,value};
  };
  const iban = text => {
    const code = String(text).replace(/\s/g,'').toUpperCase();
    if (!/^TR\d{24}$/.test(code)) return null;
    // Country code and check digits go to the end, T=29 and R=27, and the rest of 97 is 1.
    const number = code.slice(4) + '2927' + code.slice(2,4);
    return [...number].reduce((rest,digit) => (rest * 10 + Number(digit)) % 97, 0) === 1 ? code : null;
  };
  const birthDate = (day,month,year) => {
    const date = new Date(Date.UTC(+year,+month - 1,+day));
    if (!day || !month || !year || date.getUTCDate() !== +day || date > new Date()) return null;
    return date.toISOString().slice(0,10);
  };

  scope.rules = {
    digits, phone, email, contact, iban, birthDate,
    password: text => text.length >= 8 && /\p{Lu}/u.test(text) && /\p{Ll}/u.test(text) && /\d/.test(text),
    nationalId: text => /^[1-9]\d{10}$/.test(text)
  };

  const group = (text,sizes) => {
    const parts = [];
    let at = 0;
    for (const size of sizes) {
      if (at < text.length) parts.push(text.slice(at,at + size));
      at += size;
    }
    return parts.join(' ');
  };
  scope.show = {
    phone: number => group(number,[4,3,2,2]),
    iban: code => group(code,[4,4,4,4,4,4,2]),
    maskedPhone: number => number.slice(0,4) + ' *** ** ' + number.slice(-2),
    maskedEmail: address => address.replace(/^(.{1,2})[^@]*/,'$1***'),
    maskedNationalId: number => number.slice(0,2) + '*******' + number.slice(-2),
    // Hikmet Aydın: H. A*****
    maskedName: name => {
      const words = name.trim().split(/\s+/);
      return words[0][0] + '. ' + (words.length > 1 ? words.at(-1)[0] : '') + '*****';
    },
    date: iso => iso.split('-').reverse().join('.')
  };
})(typeof window !== 'undefined' ? window.GK : module.exports);
