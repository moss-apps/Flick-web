import { ContentPage } from "./content-page";
import { CONTACT_EMAIL, DISCUSSIONS_URL, ISSUES_URL, REPO_URL } from "../site";

export function PrivacyPage(): string {
  return ContentPage({
    eyebrow: "Legal",
    title: "Privacy Policy",
    intro:
      "Flick Player and this website are local-first. Here is what stays on your device, what is requested over the network, and when.",
    updated: "December 28, 2026",
    children: `
      <p>
        <strong>Flick Player</strong> ("the App") and <strong>flick-player.site</strong> ("the
        Website") are made and maintained by <strong>Moss Laboratories and Flick Contributors</strong> ("we", "us", or "our"). This policy
        explains how the App and the Website handle data. By using either, you agree to it.
      </p>

      <h2>1. Data Collection</h2>
      <p>
        <strong>Flick does not require an account.</strong> We do not collect your music library
        or listening history on a server, and we do not sell personal data. In particular:
      </p>
      <ul>
        <li><strong>No usage analytics or telemetry</strong> are gathered</li>
        <li><strong>No crash reports</strong> are sent to us or a third-party crash service</li>
        <li><strong>No advertising identifiers</strong> are accessed or transmitted</li>
        <li><strong>No personal data is sold</strong> or shared for advertising</li>
        <li><strong>Local library and playback data stays on your device</strong> unless you use an integration described below</li>
      </ul>
      <p>
        Optional features send data directly from your device to third-party services you choose —
        such as Last.fm, ListenBrainz, your own network music server, lyrics and artwork providers,
        Discord, or a casting receiver. Like any internet request, those connections disclose
        standard technical details to the destination service, such as your IP address, request
        time, and user agent. We do not receive or store that data.
      </p>

      <h2>2. The Website</h2>
      <p>
        flick-player.site is a static website with no accounts, forms, tracking cookies, or
        analytics.
      </p>
      <ul>
        <li>
          <strong>Local storage.</strong> Public GitHub API responses (releases, repository info,
          contributors, and the latest commit) are cached in your browser's
          <code>localStorage</code> under keys beginning with <code>flick-api-</code> for 10 minutes
          to reduce API traffic. They contain only public repository data and can be removed by
          clearing site data in your browser.
        </li>
        <li>
          <strong>API proxy.</strong> In production, GitHub API requests go through a serverless
          proxy so the site can use a server-side token for rate limits. The proxy forwards read-only
          requests to GitHub and rate-limits callers per IP address.
        </li>
        <li>
          <strong>Hosting.</strong> Vercel serves the Website and processes standard request
          metadata (such as IP address and user agent) to deliver pages and protect against abuse,
          under Vercel's privacy policy.
        </li>
        <li>
          <strong>Self-hosted fonts.</strong> Fonts are served from this domain, with no requests to
          Google Fonts or other font CDNs.
        </li>
        <li>
          <strong>External images and downloads.</strong> Images embedded in GitHub release notes and
          contributor avatars load from GitHub or <code>avatars.githubusercontent.com</code>. APK
          download links go to GitHub Releases, and Google Play links go to the Play Store; those
          services apply their own privacy policies.
        </li>
      </ul>

      <h2>3. Local Data</h2>
      <p>Data generated or used by the App is stored locally on your device:</p>
      <ul>
        <li><strong>Music library metadata</strong> (tags, album art, lyrics) from local or network files</li>
        <li><strong>Play history</strong> (recently played tracks, play counts)</li>
        <li><strong>Playlists, star ratings, and favorites</strong></li>
        <li><strong>Equalizer presets and audio settings</strong></li>
        <li><strong>App preferences</strong> (theme, layout, playback options)</li>
        <li><strong>Integration credentials</strong> for Last.fm, ListenBrainz, and network music sources</li>
      </ul>
      <p>
        Credentials are stored in Android Keystore-backed secure storage via Flutter Secure
        Storage. This includes Last.fm API credentials and a session key (your Last.fm password is
        never stored), a ListenBrainz user token, and usernames/passwords or tokens for network
        music sources. This data only leaves your device for the integration you use it with.
      </p>

      <h2>4. Camera and Photos</h2>
      <p>
        Camera and photo library access are used only for Flick Replay recap posters, when you ask
        for them:
      </p>
      <ul>
        <li><strong>Camera</strong> — to take a photo for a custom recap background</li>
        <li><strong>Photo library</strong> — to pick a background image or save generated recap images to your gallery</li>
      </ul>
      <p>
        Photos and camera images are not uploaded by us. You can revoke these permissions in Android
        settings; music playback continues to work.
      </p>

      <h2>5. Storage Permissions</h2>
      <p>
        The App reads local music files, tags, album art, and lyrics, and writes files only for
        features like tag editing (via the Storage Access Framework), exporting presets or
        <code>.lrc</code> files, and saving recaps.
      </p>
      <p>
        The <strong>full</strong> GitHub APK (and Nightly, which shares its manifest) declares
        Android's <strong>All Files Access</strong> permission (<code>MANAGE_EXTERNAL_STORAGE</code>)
        so its direct scanner can read formats such as DSD and WavPack across shared storage. The
        <strong>Google Play</strong> build does not request All Files Access and uses scoped
        MediaStore and Storage Access Framework access instead. No local music files are uploaded
        to us.
      </p>

      <h2>6. USB and Other Device Permissions</h2>
      <ul>
        <li><strong>USB devices:</strong> the App enumerates and communicates with USB Audio Class 2.0 DACs locally for audio streaming. USB device details are not transmitted by us.</li>
        <li><strong>Notifications and foreground services:</strong> show playback controls and keep audio playing in the background.</li>
        <li><strong>Bluetooth:</strong> identify connected Bluetooth devices and codecs.</li>
        <li><strong>Display over other apps:</strong> power the optional floating mini-player.</li>
        <li><strong>Microphone:</strong> used by the visualizer and optional App Router playback capture. The App does not record microphone audio to files or upload it.</li>
        <li><strong>Media projection:</strong> used only for optional App Router playback capture.</li>
        <li><strong>Wake lock and audio settings:</strong> keep playback stable and configure phone audio output.</li>
      </ul>

      <h2>7. Third-Party Integrations</h2>

      <h3>7.1 Last.fm scrobbling</h3>
      <ul>
        <li>Stores your Last.fm username, API key, shared secret, session key, and any pending sign-in token in secure on-device storage. Your Last.fm password is never stored.</li>
        <li>Sends play data (artist, track, album, timestamp) directly to Last.fm. We do not receive or process it.</li>
      </ul>

      <h3>7.2 ListenBrainz</h3>
      <ul>
        <li>Stores your ListenBrainz username and user token in secure on-device storage.</li>
        <li>Sends now-playing and listen submissions to ListenBrainz (<code>api.listenbrainz.org</code>).</li>
      </ul>

      <h3>7.3 Network music sources</h3>
      <p>
        You can connect directly to music servers you choose, including Subsonic, Jellyfin/Emby,
        WebDAV, UPnP/DLNA, and SMB. Server addresses and credentials or tokens are kept in secure
        on-device storage. Metadata and artwork sync from your server, and audio streams directly
        from it — Flick does not relay your music through a developer server. Your server operator
        may log requests under their own policy.
      </p>

      <h3>7.4 Album art, metadata, and lyrics</h3>
      <ul>
        <li>The App queries public services including MusicBrainz/Cover Art Archive, iTunes/Apple Music, Deezer, LRCLIB, lyrics.ovh, and Better Lyrics (which also serves the KuGou and QQ Music source options), plus lrc.red.</li>
        <li>Lookups send the track title, artist, album, and duration when available so the service can find a match.</li>
        <li>Downloaded images and lyrics are cached on your device. No account credentials are sent to these lookup services.</li>
        <li>Optional motion-art requests may go through the public <code>artwork.boidu.dev</code> proxy.</li>
      </ul>

      <h3>7.5 Discord Rich Presence</h3>
      <p>
        If enabled, the App sends your current track, artist, album, artwork, and elapsed playback
        time to Discord (querying iTunes for artwork if none is local). Discord's privacy policy
        governs how Discord handles it.
      </p>

      <h3>7.6 Casting</h3>
      <p>
        When you cast playback, the App discovers DLNA/UPnP and Chromecast receivers on your local
        network. A receiver gets track metadata and a temporary stream URL, and may fetch audio
        directly from your configured network music source.
      </p>

      <h3>7.7 Moss ecosystem (Latch integration)</h3>
      <p>
        Flick can receive local playback handoffs from Latch, another Moss app. Handoff intents
        carry only the file paths or metadata needed to play the track and stay on your device.
      </p>

      <h3>7.8 App updates</h3>
      <ul>
        <li><strong>Google Play build (<code>play</code> flavor):</strong> updates only through Google Play In-App Updates, governed by Google's privacy policy.</li>
        <li><strong>GitHub build (<code>full</code> flavor) and Nightly:</strong> check the GitHub Releases API for updates and release notes (Nightly reads only the <code>canary</code> release). Update checks may run automatically when you are online. GitHub receives standard request data such as your IP address.</li>
      </ul>

      <h2>8. Internet Access</h2>
      <p>The App uses internet access only for features such as:</p>
      <ul>
        <li>Album art, metadata, and lyrics lookups from the providers listed above</li>
        <li>Last.fm or ListenBrainz scrobbling, if you enable them</li>
        <li>Streaming from network music sources you configure</li>
        <li>Discord Rich Presence, if enabled</li>
        <li>Casting to a receiver</li>
        <li>Checking for updates and release notes on Google Play or GitHub</li>
      </ul>
      <p>
        Each destination service receives the data required for that request plus standard network
        metadata. We do not control those third parties' privacy practices.
      </p>

      <h2>9. Children's Privacy</h2>
      <p>
        The App is designed not to collect personal information from any user, regardless of age.
        If you believe a child has sent personal information through an enabled third-party
        integration, contact us.
      </p>

      <h2>10. Changes to This Policy</h2>
      <p>
        We may update this Privacy Policy as features change. Changes are reflected in the
        "Last updated" date at the top of this page.
      </p>

      <h2>11. Contact</h2>
      <ul>
        <li><strong>Email</strong>: <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a></li>
        <li><strong>Issues</strong>: <a href="${ISSUES_URL}" target="_blank" rel="noopener">${ISSUES_URL.replace("https://", "")}</a></li>
        <li><strong>Discussions</strong>: <a href="${DISCUSSIONS_URL}" target="_blank" rel="noopener">${DISCUSSIONS_URL.replace("https://", "")}</a></li>
        <li><strong>Security reports</strong>: use the private reporting process in <a href="${REPO_URL}/blob/main/SECURITY.md" target="_blank" rel="noopener">SECURITY.md</a> rather than a public issue</li>
      </ul>

      <hr />
      <p>
        Flick Player is open source under the MIT License. You can review the source code to verify
        the behavior described here.
      </p>
    `,
  });
}
