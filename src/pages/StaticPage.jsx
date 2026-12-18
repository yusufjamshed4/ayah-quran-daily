export default function StaticPage({ title = 'AYAH' }) {
  return (
    <div className="container-x py-16 max-w-2xl">
      <h1 className="text-3xl font-semibold">{title}</h1>
      <p className="mt-6 text-darkgrey leading-relaxed">
        {title === 'Privacy Policy' &&
          'AYAH stores your reading progress, bookmarks, and settings. When signed in, this data is stored securely in your Supabase account and is accessible only to you. Guest data stays on your device.'}
        {title === 'Terms of Use' &&
          'AYAH is provided for Quran reading and listening. Quran text and audio are sourced from AlQuran Cloud and its audio CDN. Please verify attribution and reuse permissions before public or commercial publishing.'}
        {title === 'Contact' &&
          'For questions or feedback about AYAH, contact the creator, Yusuf Jamshed.'}
      </p>
    </div>
  );
}
