// Invented people, numbers and addresses for the simulated services in mock.js and contracts.js.
// Nothing here belongs to a real person. Delete this file together with them.
(function (scope) {
  // İl > ilçe > mahalle > cadde / sokak > bina
  const places = {
    'Ankara': {
      'Çankaya': {'Kızılay Mah.':{'Atatürk Blv.':['101','115'],'Meşrutiyet Cad.':['14']},'Bahçelievler Mah.':{'Aşkabat Cad.':['22']}}
    },
    'İstanbul': {
      'Beşiktaş': {'Sinanpaşa Mah.':{'Ihlamurdere Cad.':['9','31']}},
      'Kadıköy': {
        'Caferağa Mah.':{'Moda Cad.':['12','24'],'Şair Nefi Sok.':['5']},
        'Fenerbahçe Mah.':{'Fener Kalamış Cad.':['40']}
      },
      'Üsküdar': {'Altunizade Mah.':{'Kısıklı Cad.':['18']}}
    },
    'İzmir': {
      'Karşıyaka': {'Bostanlı Mah.':{'Cemal Gürsel Cad.':['210','212']}}
    }
  };
  const units = ['1','2','3','4','5','6','7','8'];

  const home = {
    elif:['İstanbul','Kadıköy','Caferağa Mah.','Moda Cad.','24','5'],
    hikmet:['İstanbul','Kadıköy','Fenerbahçe Mah.','Fener Kalamış Cad.','40','8'],
    flat:['İstanbul','Kadıköy','Caferağa Mah.','Moda Cad.','12','4'],
    office:['İstanbul','Kadıköy','Caferağa Mah.','Şair Nefi Sok.','5','1'],
    studio:['İstanbul','Kadıköy','Caferağa Mah.','Şair Nefi Sok.','5','3'],
    garden:['İstanbul','Üsküdar','Altunizade Mah.','Kısıklı Cad.','18','6'],
    seaside:['İzmir','Karşıyaka','Bostanlı Mah.','Cemal Gürsel Cad.','210','3']
  };

  const people = {
    elif:{name:'Elif Kaya',phone:'05000000001',email:'elif.kaya@ornek.com',member:'elif'},
    hikmet:{name:'Hikmet Aydın',phone:'05000000002',email:'hikmet.aydin@ornek.com',member:'hikmet'},
    can:{name:'Can Demir',phone:'05000000021',email:'can.demir@ornek.com',member:null},
    murat:{name:'Murat Öz',phone:'05000000022',email:'murat.oz@ornek.com',member:null},
    ayse:{name:'Ayşe Yıldız',phone:'05000000023',email:'ayse.yildiz@ornek.com',member:null}
  };
  // Contracts of Hikmet, one for every status a card can show. day(-3) is three days ago.
  // Derya has none, so the first screen of a new contract and the empty panel can be seen too.
  function contracts(day) {
    const date = days => day(days).slice(0,10);
    const base = {
      creator:'evsahibi', replaces:[], purpose:'konut', months:12, payday:5, iban:'TR400006200000000000000001',
      commission:0, furnished:false, items:[], features:{}, terms:['kullanim','artis','kiraci','evsahibi'], ownTerm:'',
      corrections:[], correction:null, invites:[], approvals:[], extension:null
    };
    const owner = days => ({...people.hikmet,state:'approved',at:day(days)});
    const approvals = days => [{id:'depozito',role:'evsahibi',at:day(days)},{id:'cekilme',role:'evsahibi',at:day(days)}];
    return [
      {
        ...base, id:'SID-2026-40718265', status:'done', at:day(-128), property:home.elif, start:date(-120), rent:32000, deposit:{months:2}, payer:'yari',
        parties:{evsahibi:owner(-128),kiraci:{...people.elif,state:'approved',at:day(-125),openedAt:day(-126)},emlakci:null},
        shareApproved:true, sentAt:day(-127), paymentApproved:true, barcode:'GK7Q2M9X4B1T8R5K3N',
        invites:[{to:'kiraci',channel:'sms',at:day(-127),code:'TRK-7K2M4Q'}],
        approvals:[...approvals(-128),...['duzenli-odeme','cayma','on-bilgilendirme','mesafeli-hizmet'].map(id => ({id,role:'kiraci',at:day(-124)}))],
        payment:{at:day(-124),card:{name:'Kira kartım',last:'1111'}},
        history:[['created','evsahibi',-128],['sent','evsahibi',-127],['opened','kiraci',-126],['approved','kiraci',-125],['allApproved',null,-125],['shareApproved','evsahibi',-125],['paid','kiraci',-124]].map(([key,role,days]) => ({key,role,at:day(days)}))
      },
      {
        ...base, id:'SID-2026-55903147', status:'sent', at:day(-1), property:home.studio, purpose:'isyeri', start:date(20), rent:45000, deposit:{months:3}, payer:'kiraci',
        parties:{evsahibi:owner(-1),kiraci:{...people.elif,member:null,state:'sent',at:day(-1),deadline:day(6)},emlakci:null},
        sentAt:day(-1), invites:[{to:'kiraci',channel:'sms',at:day(-1),code:'TRK-9P3X6B'},{to:'kiraci',channel:'email',at:day(-1),code:'TRK-2H8V5D'}],
        approvals:approvals(-1).slice(0,1), history:[['created','evsahibi',-1],['sent','evsahibi',-1]].map(([key,role,days]) => ({key,role,at:day(days)}))
      },
      {
        ...base, id:'SID-2026-31880429', status:'expired', at:day(-22), property:home.flat, start:date(5), rent:30000, deposit:{months:3}, payer:'evsahibi',
        parties:{evsahibi:owner(-22),kiraci:{...people.murat,state:'sent',at:day(-21),deadline:day(-14)},emlakci:null},
        sentAt:day(-21), expiredAt:day(-14), invites:[{to:'kiraci',channel:'whatsapp',at:day(-21),code:'TRK-4T7N1C'}],
        approvals:approvals(-22), history:[['created','evsahibi',-22],['sent','evsahibi',-21],['expired',null,-14]].map(([key,role,days]) => ({key,role,at:day(days)}))
      },
      {
        ...base, id:'SID-2026-20457713', status:'cancelled', at:day(-47), property:home.flat, start:date(-20), rent:34000, deposit:{months:3}, payer:'kiraci',
        parties:{evsahibi:owner(-47),kiraci:{...people.can,state:'rejected',at:day(-44),openedAt:day(-45)},emlakci:null},
        sentAt:day(-46), cancelled:{reason:'rejected',by:'kiraci',at:day(-44)}, invites:[{to:'kiraci',channel:'sms',at:day(-46),code:'TRK-6W5R8J'}],
        approvals:approvals(-47).slice(0,1), history:[['created','evsahibi',-47],['sent','evsahibi',-46],['opened','kiraci',-45],['rejected','kiraci',-44]].map(([key,role,days]) => ({key,role,at:day(days)}))
      },
      {
        ...base, id:'SID-2025-11296384', status:'ended', at:day(-435), property:home.flat, start:date(-430), rent:24000, deposit:{months:2}, payer:'kiraci',
        parties:{evsahibi:owner(-435),kiraci:{...people.ayse,state:'approved',at:day(-432),openedAt:day(-433)},emlakci:null},
        shareApproved:false, sentAt:day(-434), paymentApproved:true, barcode:'GK3D8L1P6V9C2Z7H4S',
        invites:[{to:'kiraci',channel:'email',at:day(-434),code:'TRK-1B9F3Y'}],
        approvals:[...approvals(-435).slice(0,1),...['duzenli-odeme','cayma','on-bilgilendirme','mesafeli-hizmet'].map(id => ({id,role:'kiraci',at:day(-431)}))],
        payment:{at:day(-431),card:{name:'Kartım',last:'4444'}},
        history:[['created','evsahibi',-435],['sent','evsahibi',-434],['approved','kiraci',-432],['allApproved',null,-432],['paid','kiraci',-431],['ended',null,-65]].map(([key,role,days]) => ({key,role,at:day(days)}))
      }
    ];
  }
  const notices = day => [
    {contract:'SID-2026-55903147',role:'kiraci',key:'invited',by:'evsahibi',at:day(-1)},
    {contract:'SID-2026-31880429',role:'evsahibi',key:'expired',at:day(-14)},
    {contract:'SID-2026-20457713',role:'evsahibi',key:'rejected',by:'kiraci',at:day(-44)},
    {contract:'SID-2026-40718265',role:'evsahibi',key:'paid',by:'kiraci',at:day(-124)}
  ];

  scope.demoData = {
    places,
    units,
    password:'Kira2026a',
    // The surnames of Hikmet and Derya are placeholders.
    members:[
      {
        id:'elif', firstName:'Elif', lastName:'Kaya', role:'kiraci',
        phone:{value:'05000000001',verified:true}, email:{value:'elif.kaya@ornek.com',verified:true},
        card:'yes', cards:[{id:'kart-elif',name:'Kira kartım',last:'1111',brand:'Visa',until:'12/29'}], customer:true,
        approvals:[{id:'kvkk',at:'2026-07-14T09:12:00.000Z'},{id:'kullanici-sozlesmesi',at:'2026-07-14T09:12:00.000Z'}],
        identity:{nationalId:'23*******12',birthDate:'1992-07-08',gender:'Kadın',source:'typed'},
        address:home.elif,
        profiles:{kiraci:{complete:true,kind:'bireysel'}}
      },
      {
        id:'hikmet', firstName:'Hikmet', lastName:'Aydın', role:'evsahibi',
        phone:{value:'05000000002',verified:true}, email:{value:'hikmet.aydin@ornek.com',verified:true},
        card:'yes', customer:true,
        approvals:[{id:'kvkk',at:'2025-10-02T07:40:00.000Z'},{id:'kullanici-sozlesmesi',at:'2025-10-02T07:40:00.000Z'}],
        identity:{nationalId:'12*******01',birthDate:'1968-03-21',gender:'Erkek',source:'typed'},
        address:home.hikmet,
        // The second profile shows the switch between profiles and the empty page of a Kiracı.
        profiles:{
          evsahibi:{complete:true,properties:[{address:home.flat,authority:'tapu'},{address:home.elif,authority:'tapu'},{address:home.studio,authority:'tapu'}],iban:'TR400006200000000000000001'},
          kiraci:{complete:true,kind:'bireysel'}
        }
      },
      {
        id:'derya', firstName:'Derya', lastName:'Şahin', role:'emlakci',
        phone:{value:'05000000003',verified:true}, email:{value:'derya.sahin@ornek.com',verified:true},
        card:'yes', customer:false,
        approvals:[{id:'kvkk',at:'2026-09-21T11:05:00.000Z'},{id:'kullanici-sozlesmesi',at:'2026-09-21T11:05:00.000Z'},{id:'emlakci-sozlesmesi',at:'2026-09-21T11:20:00.000Z'},{id:'yetki-beyani',at:'2026-09-21T11:20:00.000Z'}],
        identity:{nationalId:'34*******23',birthDate:'1986-04-12',gender:'Kadın',source:'typed'},
        address:null,
        profiles:{emlakci:{
          complete:true, companyType:'sahis', companyName:'Moda Emlak Danışmanlık', licence:'3400127',
          taxOffice:'Kadıköy', taxNumber:'6220481937', mersis:'', accountingEmail:'muhasebe@ornek.com',
          companyAddress:home.office, iban:'TR130006200000000000000002', declaration:true,
          portfolio:[
            {address:home.flat,owner:people.hikmet,state:'authorised',at:'2026-10-05T08:30:00.000Z'},
            {address:home.garden,owner:{name:'Burak Tekin',phone:'05000000024',email:'burak.tekin@ornek.com',member:null},state:'asked',at:'2026-12-18T13:10:00.000Z'}
          ]
        }}
      }
    ],
    contracts,
    notices,
    // The list a search for an Emlakçı looks through, next to the members with that profile.
    agents:[
      {name:'Çınar Gayrimenkul',person:'Okan Çınar',licence:'3400218',taxNumber:'2480173365',phone:'05000000011',email:'okan@ornek.com'},
      {name:'Bostanlı Emlak Ofisi',person:'Seda Bulut',licence:'3500342',taxNumber:'1930664821',phone:'05000000012',email:'seda@ornek.com'},
      {name:'Kızılay Konut',person:'Tolga Er',licence:'0600517',taxNumber:'3851190274',phone:'05000000013',email:'tolga@ornek.com'}
    ],
    // The only cards the simulated GarantiPay accepts. Published test numbers, no real card.
    cards:[
      {number:'4111111111111111',brand:'Visa',until:'12/29',valid:true},
      {number:'5555555555554444',brand:'Mastercard',until:'08/30',valid:true},
      {number:'4000000000000002',brand:'Visa',until:'05/28',valid:false}
    ],
    // What the other sign-in services hand over. "known" belongs to a seeded member.
    accounts:{
      garanti:{
        new:{subject:'gb-1',firstName:'Ahmet',lastName:'Yılmaz',email:'ahmet.yilmaz@ornek.com',phone:'05000000004',nationalId:'45*******34',birthDate:'1980-03-21'},
        known:{subject:'gb-2',firstName:'Hikmet',lastName:'Aydın',email:'hikmet.aydin@ornek.com',phone:'05000000002',nationalId:'12*******01',birthDate:'1968-03-21'}
      },
      google:{
        new:{subject:'g-1',firstName:'Selin',lastName:'Arı',email:'selin.ari@ornek.com'},
        known:{subject:'g-2',firstName:'Elif',lastName:'Kaya',email:'elif.kaya@ornek.com'}
      },
      // Apple can hide the address behind a forwarding one.
      apple:{
        new:{subject:'a-1',firstName:'Selin',lastName:'Arı',email:'x7k2p9q4mz@gizli.ornek.com'},
        known:{subject:'a-2',firstName:'Elif',lastName:'Kaya',email:'elif.kaya@ornek.com'}
      }
    },
    // Typed into the forms by the presenter tools.
    samples:{
      signUp:{firstName:'Deniz',lastName:'Yalın',phone:'05000000005',email:'deniz.yalin@ornek.com'},
      contact:{name:'Deniz Yalın',phone:'05000000005',email:'',role:'kiraci',topic:'odeme',message:'Kiramı her ay hangi gün ödeyeceğimi nereden görebilirim?'},
      tenant:{firstName:'Elif',lastName:'Kaya',phone:'05000000001',email:'elif.kaya@ornek.com',kind:'bireysel'},
      // A contract that is running already and moves to GarantiKiram.
      transfer:{property:home.flat, start:'2025-03-01', months:12, renewal:'tufe', rent:30000, payday:5, file:'kira-sozlesmesi-2025.pdf', note:'Kira son artıştan sonra 32.000 TRY oldu.', reason:'Kiramı hesabıma havale olarak almak istiyorum.'},
      contractProperty:home.flat, agent:'Moda Emlak', rent:30000, correction:28000, newProperty:home.seaside, portfolio:home.studio,
      owner:{name:'Hikmet Aydın',phone:'05000000002',email:'hikmet.aydin@ornek.com'},
      nationalId:'56789012345', birthDate:['17','5','1990'], gender:'Kadın',
      address:home.elif, property:home.flat, companyAddress:home.office,
      iban:'TR330006100519786457841326', licence:'3400256',
      companyName:'Örnek Danışmanlık', taxOffice:'Kadıköy', taxNumber:'1234567890', mersis:'0123456789012345', accountingEmail:'muhasebe@ornek.com'
    }
  };
})(typeof window !== 'undefined' ? window.GK : module.exports);
