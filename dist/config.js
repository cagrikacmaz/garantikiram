// Everything that may change without a redesign. Pages are generated from these values too:
// run node tools/build-pages.cjs after an edit.
(function (scope) {
  scope.config = {
    // Shares of the amount they apply to. The POS rate is not final yet.
    rates: { service:.012, vat:.20, pos:.03 },
    flags: {
      socialLogin:true,
      garantiLogin:true,
      contentGate:false,
      secondPdfLogo:false,
      demoHelpers:true
    },
    // Membership, profile type chosen, profile complete, first payment. In percent.
    profileProgress: [10,30,80,100],
    roles: {
      kiraci: {
        banner:'assets/kapi.webp',
        bannerAlt:'Yeşil kapının kilidinde ev şeklinde deri anahtarlık',
        film:''
      },
      emlakci: {
        banner:'assets/kapi.webp',
        bannerAlt:'Yeşil kapının kilidinde ev şeklinde deri anahtarlık',
        film:''
      },
      evsahibi: {
        banner:'assets/konut.webp',
        bannerAlt:'Akşam saatlerinde aydınlık bir apartman',
        film:''
      }
    },
    // Hidden everywhere while empty.
    supportPhone:'',
    insuranceSite:'GarantiKiramsigorta.com.tr',
    // Turn on when the address above answers. Until then the redirect is only explained.
    insuranceSiteLive:false,
    // Asks for the cookie choice again when it changes.
    cookiePolicyVersion:'v1'
  };
})(typeof window !== 'undefined' ? (window.GK = window.GK || {}) : module.exports);
