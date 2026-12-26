import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import LanguageToggle from '../components/LanguageToggle'

const WHATSAPP_DEMO = '937894051140'

const FEATURES = {
  en: [
    { title: 'Your shop link', desc: 'A short link you paste in WhatsApp and Facebook. Buyers open it on any phone, no app needed.' },
    { title: 'Products with photos', desc: 'Name, price in AFN, photo, category, variants like size or colour, and real stock numbers.' },
    { title: 'Orders in one place', desc: 'Every checkout becomes a clear order with buyer name, phone, address and items. No lost chats.' },
    { title: 'Customers', desc: 'See who buys again, their total spent and their last order, with one tap to copy their number.' },
    { title: 'Dashboard', desc: 'Revenue, new orders, sales for the last 7 days, top products, low stock alerts and CSV export.' },
    { title: 'Dari and Pashto', desc: 'The buyer side speaks Dari and Pashto, right to left. Sellers can switch English too.' },
    { title: 'Cash or wallet', desc: 'Buyers pick cash on delivery or send to your HesabPay wallet. The order arrives with the choice.' },
    { title: 'Plans that grow', desc: 'Start free with 20 products. Upgrade to Pro or Business when sales grow.' }
  ],
  fa: [
    { title: 'لینک دوکان شما', desc: 'یک لینک کوتاه که در واتس‌اپ و فیسبوک می‌گذارید. خریداران در هر گوشی باز می‌کنند، بدون اپلیکیشن.' },
    { title: 'محصولات با عکس', desc: 'نام، قیمت به افغانی، عکس، دسته‌بندی، سایز یا رنگ و تعداد واقعی موجودی.' },
    { title: 'سفارش‌ها در یک جا', desc: 'هر خرید یک سفارش واضح با نام خریدار، شماره، آدرس و اجناس می‌شود. چت‌های گم‌شده دیگر نیست.' },
    { title: 'مشتریان', desc: 'ببینید چه کسی دوباره می‌خرد، مجموع خرید و آخرین سفارش او، با یک لمس برای کاپی شماره.' },
    { title: 'داشبورد', desc: 'درآمد، سفارش‌های جدید، فروش ۷ روز اخیر، محصولات پرفروش، هشدار موجودی کم و خروجی CSV.' },
    { title: 'دری و پشتو', desc: 'بخش خریدار به دری و پشتو، راست به چپ. فروشنده هم می‌تواند انگلیسی را انتخاب کند.' },
    { title: 'نقد یا کیف پول', desc: 'خریدار پرداخت در محل یا انتقال به کیف پول حساب‌پی را انتخاب می‌کند. سفارش با همین انتخاب می‌آید.' },
    { title: 'پلان‌های رشد', desc: 'با ۲۰ محصول رایگان شروع کنید. وقتی فروش زیاد شد به حرفه‌ای یا تجاری ارتقا دهید.' }
  ],
  ps: [
    { title: 'ستاسو د دوکان لینک', desc: 'یو لنډ لینک چې په واټس اپ او فیسبوک کې ځای پرځای کوئ. پیرودونکي یې په هر تلیفون کې خلاصوي، اپلیکیشن ته اړتیا نشته.' },
    { title: 'توکي له انځورونو سره', desc: 'نوم، بیه په افغانۍ، انځور، کټګوري، سایز یا رنګ او د سټاک ریښتینی شمیر.' },
    { title: 'امرونه په یو ځای کې', desc: 'هره تادیه یو روښانه امر کیږي چې د پیرودونکي نوم، تلیفون، پته او توکي پکې دي. ورک شوي چیټونه نور نشته.' },
    { title: 'پیرودونکي', desc: 'وګورئ چې څوک بیا اخلي، ټول لګښت او وروستی امر یې، په یوه ټک کې د شمیرې کاپي.' },
    { title: 'ډشبورډ', desc: 'عاید، نوي امرونه، د تیرو ۷ ورځو پلور، غوره توکي، د کم سټاک خبرتیا او CSV صادرات.' },
    { title: 'دري او پښتو', desc: 'د پیرودونکي برخه په دري او پښتو، ښي څخه کیڼ. پلورونکی هم انګلیسي غوره کولی شي.' },
    { title: 'نغد یا بټوه', desc: 'پیرودونکي په ځای کې تادیه یا حساب پی بټوې ته لیږد غوره کوي. امر له همدې انتخاب سره راځي.' },
    { title: 'د ودې پلانونه', desc: 'له ۲۰ وړیا توکو سره پیل کړئ. کله چې پلور زیات شو مسلکي یا سوداګریز ته لوړ شئ.' }
  ]
}

const STEPS = {
  en: [
    { n: '1', title: 'Create your shop', desc: 'Register with your email and fill your shop name and city.' },
    { n: '2', title: 'Add products', desc: 'Upload a photo, set price and stock. Add categories or sizes if you need.' },
    { n: '3', title: 'Share your link', desc: 'Copy your shop link and post it in your WhatsApp status or groups.' },
    { n: '4', title: 'Receive orders', desc: 'Orders appear in your dashboard. A WhatsApp message also reaches you.' }
  ],
  fa: [
    { n: '۱', title: 'دوکان خود را بسازید', desc: 'با ایمیل ثبت‌نام کنید و نام و شهر دوکان را بنویسید.' },
    { n: '۲', title: 'محصولات اضافه کنید', desc: 'عکس بگذارید، قیمت و موجودی را تعیین کنید. اگر لازم بود دسته یا سایز اضافه کنید.' },
    { n: '۳', title: 'لینک را شریک کنید', desc: 'لینک دوکان را کاپی کنید و در استاتوس یا گروپ واتس‌اپ بگذارید.' },
    { n: '۴', title: 'سفارش بگیرید', desc: 'سفارش‌ها در داشبورد ظاهر می‌شوند. یک پیام واتس‌اپ هم به شما می‌رسد.' }
  ],
  ps: [
    { n: '۱', title: 'خپل دوکان جوړ کړئ', desc: 'په ایمیل سره ثبت شئ او د دوکان نوم او ښار ولیکئ.' },
    { n: '۲', title: 'توکي اضافه کړئ', desc: 'انځور پورته کړئ، بیه او سټاک وټاکئ. که اړتیا وه کټګوري یا سایز اضافه کړئ.' },
    { n: '۳', title: 'لینک شریک کړئ', desc: 'د دوکان لینک کاپي کړئ او په واټس اپ حالت یا ګروپونو کې یې ځای پرځای کړئ.' },
    { n: '۴', title: 'امرونه ترلاسه کړئ', desc: 'امرونه په ډشبورډ کې ښکاري. یو واټس اپ پیغام هم تاسو ته رسي.' }
  ]
}

const PLAN_NOTES = {
  en: {
    free: 'For small shops starting online.',
    pro: 'For growing shops with more stock.',
    business: 'For shops with a large catalogue.',
    limitFree: 'Up to 20 products',
    limitPro: 'Up to 200 products',
    limitBusiness: 'Unlimited products',
    perMonth: 'per month'
  },
  fa: {
    free: 'برای دوکان‌های کوچک که تازه آنلاین می‌شوند.',
    pro: 'برای دوکان‌های در حال رشد با موجودی بیشتر.',
    business: 'برای دوکان‌هایی با کاتالوگ بزرگ.',
    limitFree: 'تا ۲۰ محصول',
    limitPro: 'تا ۲۰۰ محصول',
    limitBusiness: 'محصولات نامحدود',
    perMonth: 'در ماه'
  },
  ps: {
    free: 'د کوچنیو دوکانونو لپاره چې نو آنلاین کیږي.',
    pro: 'د ودې په حال کې دوکانونو لپاره چې ډیر سټاک لري.',
    business: 'د لوی کټلاګ لرونکو دوکانونو لپاره.',
    limitFree: 'تر ۲۰ توکو پورې',
    limitPro: 'تر ۲۰۰ توکو پورې',
    limitBusiness: 'بې حده توکي',
    perMonth: 'په میاشت کې'
  }
}

export default function Landing() {
  const { t, i18n } = useTranslation()
  const lang = (i18n.language === 'fa' || i18n.language === 'ps') ? i18n.language : 'en'

  const features = FEATURES[lang]
  const steps = STEPS[lang]
  const notes = PLAN_NOTES[lang]

  const plans = [
    { name: t('plan_free'), price: '0', limit: notes.limitFree, note: notes.free },
    { name: t('plan_pro'), price: '399', limit: notes.limitPro, note: notes.pro },
    { name: t('plan_business'), price: '899', limit: notes.limitBusiness, note: notes.business }
  ]

  const isRtl = lang !== 'en'

  return (
    <div className="min-h-screen bg-lime-pale dark:bg-slate-mid text-slate-mid dark:text-lime-pale" dir={isRtl ? 'rtl' : 'ltr'}>
      <header className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between flex-wrap gap-2">
        <h1 className="text-2xl font-bold tracking-tight">Dukanak</h1>
        <div className="flex items-center gap-2">
          <LanguageToggle />
          <Link
            to="/app/login"
            className="text-sm px-3 py-1.5 rounded-full border border-slate-mid/25 dark:border-lime-pale/25"
          >
            {t('login')}
          </Link>
          <Link
            to="/app/register"
            className="text-sm px-3 py-1.5 rounded-full bg-lime-soft text-ink-dark font-bold"
          >
            {t('landing_start_free')}
          </Link>
        </div>
      </header>

      <section className="max-w-5xl mx-auto px-4 pt-10 pb-16">
        <p className="text-xs uppercase tracking-wider opacity-60 mb-3">{t('landing_eyebrow')}</p>
        <h2 className="text-4xl md:text-5xl font-bold leading-tight mb-4">
          {t('landing_hero_title')}
        </h2>
        <p className="text-base md:text-lg opacity-80 max-w-2xl mb-8">
          {t('landing_hero_sub')}
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/app/register"
            className="px-5 py-3 rounded-xl bg-lime-soft text-ink-dark font-bold"
          >
            {t('landing_cta_register')}
          </Link>
          <a
            href={`https://wa.me/${WHATSAPP_DEMO}?text=${encodeURIComponent('Hello, I want a demo of Dukanak')}`}
            target="_blank"
            rel="noreferrer"
            className="px-5 py-3 rounded-xl bg-slate-mid text-lime-pale font-bold dark:bg-lime-soft dark:text-ink-dark"
          >
            {t('landing_cta_demo')}
          </a>
        </div>
      </section>

      <section className="bg-white/60 dark:bg-ink-dark/60 border-y border-slate-mid/10">
        <div className="max-w-5xl mx-auto px-4 py-12">
          <h3 className="text-2xl font-bold mb-2">{t('landing_problem_title')}</h3>
          <p className="opacity-80 max-w-2xl mb-8">
            {t('landing_problem_text')}
          </p>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 py-12">
        <h3 className="text-2xl font-bold mb-6">{t('landing_inside_title')}</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {features.map((f) => (
            <div
              key={f.title}
              className="bg-white dark:bg-ink-dark rounded-2xl border border-slate-mid/15 p-4"
            >
              <p className="font-bold mb-1">{f.title}</p>
              <p className="text-xs opacity-70">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white/60 dark:bg-ink-dark/60 border-y border-slate-mid/10">
        <div className="max-w-5xl mx-auto px-4 py-12">
          <h3 className="text-2xl font-bold mb-6">{t('landing_steps_title')}</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            {steps.map((s) => (
              <div
                key={s.n}
                className="bg-white dark:bg-ink-dark rounded-2xl border border-slate-mid/15 p-4"
              >
                <p className="text-xs opacity-60 mb-1">{s.n}</p>
                <p className="font-bold mb-1">{s.title}</p>
                <p className="text-xs opacity-70">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 py-12">
        <h3 className="text-2xl font-bold mb-6">{t('landing_pricing_title')}</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {plans.map((p) => (
            <div
              key={p.name}
              className="bg-white dark:bg-ink-dark rounded-2xl border border-slate-mid/15 p-5"
            >
              <p className="font-bold text-lg">{p.name}</p>
              <p className="text-3xl font-bold mt-2">
                {p.price === '0' ? t('plan_free') : `${p.price} ${t('afn')}`}
              </p>
              {p.price !== '0' && <p className="text-xs opacity-60">{notes.perMonth}</p>}
              <p className="text-sm mt-3">{p.limit}</p>
              <p className="text-xs opacity-70 mt-1">{p.note}</p>
            </div>
          ))}
        </div>
        <p className="text-xs opacity-60 mt-4">{t('landing_pricing_note')}</p>
      </section>

      <section className="bg-white/60 dark:bg-ink-dark/60 border-y border-slate-mid/10">
        <div className="max-w-5xl mx-auto px-4 py-12 text-center">
          <h3 className="text-2xl font-bold mb-3">{t('landing_see_title')}</h3>
          <p className="opacity-80 mb-6">{t('landing_see_text')}</p>
          <a
            href={`https://wa.me/${WHATSAPP_DEMO}?text=${encodeURIComponent('Hello, I want a demo of Dukanak')}`}
            target="_blank"
            rel="noreferrer"
            className="inline-block px-6 py-3 rounded-xl bg-lime-soft text-ink-dark font-bold"
          >
            {t('landing_see_button')}
          </a>
        </div>
      </section>

      <footer className="max-w-5xl mx-auto px-4 py-8 flex flex-wrap gap-4 items-center justify-between text-xs opacity-70">
        <p>Dukanak</p>
        <div className="flex gap-4">
          <Link to="/app/login">{t('login')}</Link>
          <Link to="/app/register">{t('register')}</Link>
        </div>
      </footer>
    </div>
  )
}