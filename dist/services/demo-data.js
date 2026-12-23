// Invented people, numbers and addresses for the simulated services in mock.js.
// Nothing here belongs to a real person. Delete this file together with mock.js.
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
    office:['İstanbul','Kadıköy','Caferağa Mah.','Şair Nefi Sok.','5','1']
  };

  scope.demoData = {
    places,
    units,
    password:'Kira2026a',
    // The surnames of Hikmet and Derya are placeholders.
    members:[
      {
        id:'elif', firstName:'Elif', lastName:'Kaya', role:'kiraci',
        phone:{value:'05000000001',verified:true}, email:{value:'elif.kaya@ornek.com',verified:true},
        card:'yes', customer:true,
        identity:{nationalId:'23*******12',birthDate:'1992-07-08',gender:'Kadın',source:'edevlet'},
        address:home.elif,
        profiles:{kiraci:{complete:true,kind:'bireysel'}}
      },
      {
        id:'hikmet', firstName:'Hikmet', lastName:'Aydın', role:'evsahibi',
        phone:{value:'05000000002',verified:true}, email:{value:'hikmet.aydin@ornek.com',verified:true},
        card:'yes', customer:true,
        identity:{nationalId:'12*******01',birthDate:'1968-03-21',gender:'Erkek',source:'edevlet'},
        address:home.hikmet,
        profiles:{evsahibi:{complete:true,properties:[{address:home.flat,authority:'tapu'}],iban:'TR400006200000000000000001'}}
      },
      {
        id:'derya', firstName:'Derya', lastName:'Şahin', role:'emlakci',
        phone:{value:'05000000003',verified:true}, email:{value:'derya.sahin@ornek.com',verified:true},
        card:'yes', customer:false,
        identity:{nationalId:'34*******23',birthDate:'1986-04-12',gender:'Kadın',source:'edevlet'},
        address:null,
        profiles:{emlakci:{
          complete:true, companyType:'sahis', companyName:'Moda Emlak Danışmanlık', licence:'3400127',
          taxOffice:'Kadıköy', taxNumber:'6220481937', mersis:'', accountingEmail:'muhasebe@ornek.com',
          companyAddress:home.office, iban:'TR130006200000000000000002', declaration:true
        }}
      }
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
    edevlet:{nationalId:'56*******45',birthDate:'1990-05-17',gender:'Kadın'},
    // Typed into the forms by the presenter tools.
    samples:{
      signUp:{firstName:'Deniz',lastName:'Yalın',phone:'05000000005',email:'deniz.yalin@ornek.com'},
      contact:{name:'Deniz Yalın',phone:'05000000005',email:'',role:'kiraci',topic:'odeme',message:'Kiramı her ay hangi gün ödeyeceğimi nereden görebilirim?'},
      nationalId:'56789012345', birthDate:['17','5','1990'], gender:'Kadın',
      address:home.elif, property:home.flat, companyAddress:home.office,
      iban:'TR330006100519786457841326', licence:'3400256',
      companyName:'Örnek Danışmanlık', taxOffice:'Kadıköy', taxNumber:'1234567890', mersis:'0123456789012345', accountingEmail:'muhasebe@ornek.com'
    }
  };
})(typeof window !== 'undefined' ? window.GK : module.exports);
