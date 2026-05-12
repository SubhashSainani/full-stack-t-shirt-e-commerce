export const Footer = () => (
  <footer className="border-t bg-white py-10 dark:bg-slate-950">
    <div className="mx-auto grid max-w-7xl gap-6 px-4 text-sm text-slate-500 sm:px-6 md:grid-cols-3 lg:px-8">
      <div>
        <p className="text-base font-black text-slate-950 dark:text-white">ThreadLab</p>
        <p className="mt-2 max-w-sm">Premium custom t-shirts with sharp prints, honest fabrics, and everyday fits.</p>
      </div>
      <div className="grid grid-cols-2 gap-3 md:justify-self-center">
        <a href="/shop" className="hover:text-ink dark:hover:text-white">
          Shop
        </a>
        <a href="/account" className="hover:text-ink dark:hover:text-white">
          Account
        </a>
        <a href="/login" className="hover:text-ink dark:hover:text-white">
          Sign in
        </a>
        <a href="/register" className="hover:text-ink dark:hover:text-white">
          Create account
        </a>
      </div>
      <p className="md:text-right">Free shipping over $75. Secure checkout by Stripe.</p>
    </div>
  </footer>
);

