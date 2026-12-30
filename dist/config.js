// Everything that may change without a redesign. Pages are generated from these values too:
// run node tools/build-pages.cjs after an edit.
(function (scope) {
  scope.config = {
    // Where the site is published, with the slash at the end. Used for the canonical address, the
    // share tags, the structured data and sitemap.xml. Links within the site do not need it.
    siteUrl:'https://cagrikacmaz.github.io/garantikiram/v2/',
    // Off while this is a preview: every page asks search engines to stay away.
    searchEngines:false,
    // Shares of the amount they apply to: the Hak Ediş, and the VAT on it and on the commission.
    rates: { service:.01, vat:.20 },
    flags: {
      socialLogin:true,
      garantiLogin:true,
      contentGate:false,
      secondPdfLogo:false,
      // Asks for the password again after a while without use. No effect while demoHelpers is on.
      sessionTimeout:true,
      demoHelpers:true
    },
    // Seconds: without use until the password is asked, how long before that the warning comes,
    // and the time to enter the password before the session closes.
    sessionTime: { idle:300, warning:60, answer:300 },
    // Membership, profile type chosen, profile complete, first payment. In percent.
    profileProgress: [10,30,80,100],
    roles: {
      kiraci: {
        banner:'assets/kapi.webp',
        bannerAlt:'Yeşil kapının kilidinde ev şeklinde deri anahtarlık',
        film:''
      },
      emlakci: {
        banner:'assets/anahtarlik.webp',
        bannerAlt:'Yeşil duvardaki pirinç askıda yan yana beş ev anahtarı',
        film:''
      },
      evsahibi: {
        banner:'assets/anahtar-teslim.webp',
        bannerAlt:'Yeşil kapının önünde evin anahtarını uzatan bir el',
        film:''
      }
    },
    // Shown in the footer and on Bize Ulaşın. Each one is hidden while it is empty.
    supportPhone:'0530 404 30 00',
    supportEmail:'destek@garantikiram.com.tr',
    companyAddress:'',
    // Where “bu linkten” leads in the answer for a visitor without a credit card. Plain words while empty.
    cardApplication:'',
    // DASK and Konut sigortası are bought there. The SSS answer links to it.
    insuranceSite:'https://garantikiramsigorta.com',
    // Turn on when the address above answers. Until then the insurance panel only explains the redirect.
    insuranceSiteLive:false,
    // Asks for the cookie choice again when it changes.
    cookiePolicyVersion:'v1'
  };
})(typeof window !== 'undefined' ? (window.GK = window.GK || {}) : module.exports);
