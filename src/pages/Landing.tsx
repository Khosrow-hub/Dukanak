import { Link } from 'react-router-dom'
import LanguageToggle from '../components/LanguageToggle'

const WHATSAPP_DEMO = '937894051140'

export default function Landing() {
  const features = [
    { title: 'Your shop link', desc: 'A short link you paste in WhatsApp and Facebook. Buyers open it on any phone, no app needed.' },
    { title: 'Products with photos', desc: 'Name, price in AFN, photo, category, variants like size or colour, and real stock numbers.' },
    { title: 'Orders in one place', desc: 'Every checkout becomes a clear order with buyer name, phone, address and items. No lost chats.' },
    { title: 'Customers', desc: 'See who buys again, their total spent and their last order, with one tap to copy their number.' },
    { title: 'Dashboard', desc: 'Revenue, new orders, sales for the last 7 days, top products, low stock alerts and CSV export.' },
    { title: 'Dari and Pashto', desc: 'The buyer side speaks Dari and Pashto, right to left. Sellers can switch English too.' },
    { title: 'Cash or wallet', desc: 'Buyers pick cash on delivery or send to your HesabPay wallet. The order arrives with the choice.' },
    { title: 'Plans that grow', desc: 'Start free with 20 products. Upgrade to Pro or Business when sales grow.' }
  ]

  const steps = [
    { n: '1', title: 'Create your shop', desc: 'Register with your email and fill your shop name and city.' },
    { n: '2', title: 'Add products', desc: 'Upload a photo, set price and stock. Add categories or sizes if you need.' },
    { n: '3', title: 'Share your link', desc: 'Copy your shop link and post it in your WhatsApp status or groups.' },
    { n: '4', title: 'Receive orders', desc: 'Orders appear in your dashboard. A WhatsApp message also reaches you.' }
  ]

  const plans = [
    { name: 'Free', price: '0', limit: 'Up to 20 products', note: 'For small shops starting online.' },
    { name: 'Pro', price: '399', limit: 'Up to 200 products', note: 'For growing shops with more stock.' },
    { name: 'Business', price: '899', limit: 'Unlimited products', note: 'For shops with a large catalogue.' }
  ]

  return (
    <div className="min-h-screen bg-lime-pale dark:bg-slate-mid text-slate-mid dark:text-lime-pale">
      <header className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Dukanak</h1>
        <div className="flex items-center gap-2">
          <LanguageToggle />
          <Link
            to="/app/login"
            className="text-sm px-3 py-1.5 rounded-full border border-slate-mid/25 dark:border-lime-pale/25"
          >
            Login
          </Link>
          <Link
            to="/app/register"
            className="text-sm px-3 py-1.5 rounded-full bg-lime-soft text-ink-dark font-bold"
          >
            Start free
          </Link>
        </div>
      </header>

      <section className="max-w-5xl mx-auto px-4 pt-10 pb-16">
        <p className="text-xs uppercase tracking-wider opacity-60 mb-3">For Afghan home businesses</p>
        <h2 className="text-4xl md:text-5xl font-bold leading-tight mb-4">
          Your shop online, ready in minutes.
        </h2>
        <p className="text-base md:text-lg opacity-80 max-w-2xl mb-8">
          Dukanak turns your WhatsApp and Facebook selling into a simple shop link.
          Add your products, share the link, and receive clear orders instead of scattered chats.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/app/register"
            className="px-5 py-3 rounded-xl bg-lime-soft text-ink-dark font-bold"
          >
            Create your free shop
          </Link>
          <a
            href={`https://wa.me/${WHATSAPP_DEMO}?text=${encodeURIComponent('Hello, I want a demo of Dukanak')}`}
            target="_blank"
            rel="noreferrer"
            className="px-5 py-3 rounded-xl bg-slate-mid text-lime-pale font-bold dark:bg-lime-soft dark:text-ink-dark"
          >
            Request a demo
          </a>
        </div>
      </section>

      <section className="bg-white/60 dark:bg-ink-dark/60 border-y border-slate-mid/10">
        <div className="max-w-5xl mx-auto px-4 py-12">
          <h3 className="text-2xl font-bold mb-2">The problem with selling in chat</h3>
          <p className="opacity-80 max-w-2xl mb-8">
            Prices buried in old messages. Orders lost between chats. No idea how many items are left.
            Dukanak gives your buyers one clean page and gives you one clear list of orders.
          </p>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 py-12">
        <h3 className="text-2xl font-bold mb-6">What is inside</h3>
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
          <h3 className="text-2xl font-bold mb-6">How it works</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            {steps.map((s) => (
              <div
                key={s.n}
                className="bg-white dark:bg-ink-dark rounded-2xl border border-slate-mid/15 p-4"
              >
                <p className="text-xs opacity-60 mb-1">Step {s.n}</p>
                <p className="font-bold mb-1">{s.title}</p>
                <p className="text-xs opacity-70">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 py-12">
        <h3 className="text-2xl font-bold mb-6">Simple pricing</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {plans.map((p) => (
            <div
              key={p.name}
              className="bg-white dark:bg-ink-dark rounded-2xl border border-slate-mid/15 p-5"
            >
              <p className="font-bold text-lg">{p.name}</p>
              <p className="text-3xl font-bold mt-2">
                {p.price === '0' ? 'Free' : `${p.price} AFN`}
              </p>
              {p.price !== '0' && <p className="text-xs opacity-60">per month</p>}
              <p className="text-sm mt-3">{p.limit}</p>
              <p className="text-xs opacity-70 mt-1">{p.note}</p>
            </div>
          ))}
        </div>
        <p className="text-xs opacity-60 mt-4">
          Paid plans are paid by HesabPay wallet transfer and confirmed by hand. No card needed.
        </p>
      </section>

      <section className="bg-white/60 dark:bg-ink-dark/60 border-y border-slate-mid/10">
        <div className="max-w-5xl mx-auto px-4 py-12 text-center">
          <h3 className="text-2xl font-bold mb-3">See Dukanak at work</h3>
          <p className="opacity-80 mb-6">
            We will show you the dashboard and set up your first shop with you.
          </p>
          <a
            href={`https://wa.me/${WHATSAPP_DEMO}?text=${encodeURIComponent('Hello, I want a demo of Dukanak')}`}
            target="_blank"
            rel="noreferrer"
            className="inline-block px-6 py-3 rounded-xl bg-lime-soft text-ink-dark font-bold"
          >
            Message us on WhatsApp
          </a>
        </div>
      </section>

      <footer className="max-w-5xl mx-auto px-4 py-8 flex flex-wrap gap-4 items-center justify-between text-xs opacity-70">
        <p>Dukanak</p>
        <div className="flex gap-4">
          <Link to="/app/login">Login</Link>
          <Link to="/app/register">Register</Link>
        </div>
      </footer>
    </div>
  )
}