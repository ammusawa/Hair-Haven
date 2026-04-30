export function SiteFooter() {
  return (
    <footer className="mt-10 border-t border-fuchsia-100 bg-gradient-to-r from-rose-50 to-fuchsia-50">
      <div className="mx-auto grid w-full max-w-6xl gap-6 px-6 py-8 text-sm text-fuchsia-800 md:grid-cols-4">
        <div>
          <h3 className="text-base font-semibold text-fuchsia-950">Hair Haven Nigeria</h3>
          <p className="mt-2 text-fuchsia-800">
            Crafted for women, delivered nationwide with trusted, authentic products.
          </p>
        </div>
        <div>
          <h4 className="font-semibold text-fuchsia-950">Contact</h4>
          <p className="mt-2">Beauty Support: +234 800 000 0000</p>
          <p>Email: hello@hairhaven.ng</p>
          <p>WhatsApp: +234 810 000 0000</p>
        </div>
        <div>
          <h4 className="font-semibold text-fuchsia-950">Location & Hours</h4>
          <p className="mt-2">Victoria Island, Lagos, Nigeria</p>
          <p>Mon - Sat: 9:00 AM - 7:00 PM</p>
          <p>Sunday: 12:00 PM - 5:00 PM</p>
        </div>
        <div>
          <h4 className="font-semibold text-fuchsia-950">More</h4>
          <p className="mt-2">Shipping & Returns</p>
          <p>FAQs</p>
          <p>Privacy Policy</p>
          <p>Terms of Service</p>
          <div className="mt-3 flex items-center gap-2 text-fuchsia-900">
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="rounded-md border border-fuchsia-200 bg-white p-1.5">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="1" />
              </svg>
            </a>
            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="rounded-md border border-fuchsia-200 bg-white p-1.5">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M15 3h-2a4 4 0 0 0-4 4v3H7v4h2v7h4v-7h2.5l.5-4H13V7a1 1 0 0 1 1-1h2V3z" />
              </svg>
            </a>
            <a href="https://x.com" target="_blank" rel="noopener noreferrer" aria-label="X (Twitter)" className="rounded-md border border-fuchsia-200 bg-white p-1.5">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M4 4l16 16M20 4L4 20" />
              </svg>
            </a>
            <a href="https://tiktok.com" target="_blank" rel="noopener noreferrer" aria-label="TikTok" className="rounded-md border border-fuchsia-200 bg-white p-1.5">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M14 4v8.5a3.5 3.5 0 1 1-3.5-3.5" />
                <path d="M14 4c1 2 2.5 3 5 3" />
              </svg>
            </a>
          </div>
        </div>
      </div>
      <div className="border-t border-fuchsia-100">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-4 text-xs text-fuchsia-700">
          <p>© {new Date().getFullYear()} Hair Haven. All rights reserved.</p>
          <p>Made for confident beauty routines.</p>
        </div>
      </div>
    </footer>
  );
}
