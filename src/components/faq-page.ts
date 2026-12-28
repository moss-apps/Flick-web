import { ContentPage } from "./content-page.ts";
import { CONTACT_EMAIL, ISSUES_URL, PLAY_STORE_URL, REPO_URL } from "../site.ts";

const BLOB = `${REPO_URL}/blob/main`;

interface FaqItem {
  question: string;
  answer: string;
}

export const FAQ_ITEMS: readonly FaqItem[] = [
  {
    question: "Is Flick free?",
    answer:
      "Yes. Flick is free and open source under the MIT License. There are no ads, no developer-run analytics, no subscriptions, and no premium tier. You can build it from source yourself.",
  },
  {
    question: "Which platforms are supported?",
    answer:
      "Flick runs on Android 8.0 (API 26) and later. It is built only for Android, so there are no desktop or iOS versions.",
  },
  {
    question: 'What does "bit-perfect" mean in Flick?',
    answer:
      "On the direct USB Audio Class 2.0 path, Flick's Rust engine sends audio to a USB DAC without going through Android's software mixer. For unaltered 16-bit or 24-bit PCM with EQ, DSP, and volume processing disabled, that path avoids software resampling and mixing; native DSD and DoP output are also supported. Flick checks clock lock, payload health, and USB transport continuity, but it does not measure byte-for-byte delivery from the source file to the DAC. DAP internal paths and fallback modes depend on the device and Android audio stack.",
  },
  {
    question: "Which DACs and DAPs work with Flick?",
    answer:
      "Flick targets USB Audio Class 2.0 DACs, with UAC 1.0 handled on the direct USB path. On supported DAPs it can use Oboe/AAudio exclusive mode for internal hi-res output. The Supported DACs page lists community-reported DACs and qualified DAPs; results still vary by model, firmware, and output mode, and unlisted DACs may work.",
  },
  {
    question: "Does it play DSD?",
    answer:
      "Yes. Flick reads DSF, DFF (including DST-compressed DFF), and WavPack DSD files, with native DSD over USB, DoP (DSD over PCM), and PCM conversion output modes. Byte-order and payload packing quirks are handled per DAC, but supported rates and native DSD support depend on the hardware.",
  },
  {
    question: "Play Store or GitHub APK — what's the difference?",
    answer:
      "The Google Play build uses Android's scoped MediaStore and Storage Access Framework without All Files Access, and updates only through Google Play In-App Updates. The GitHub APK (the full flavor) adds All Files Access for direct scanning of formats such as DSD and WavPack, plus Android Auto support, and checks GitHub Releases for updates. In the GitHub build, Settings > App Info > Update Channel lets you choose Stable, Pre-releases (including beta builds), or both. Both use the application ID com.mossapps.flick and the same release signing key, so they can replace one another as an update.",
  },
  {
    question: "What is Flick Nightly, and how is it different from a beta?",
    answer:
      "Flick Nightly is a rolling test build from the latest main branch commit, built after green CI or a manual workflow run and published to a single GitHub release tagged canary. It is arm64-v8a only and is not on Google Play. Unlike beta releases, Nightly uses the separate application ID com.mossapps.flick.canary and its own signing key: it installs alongside regular Flick with its own library and settings, never updates a regular install, and is never updated by one. It has the full feature set, including All Files Access and Android Auto. You install the first Nightly APK manually; after that, Nightly's own updater can offer later Nightly builds. Expect breakage in playback, library scans, or Android Auto. The Nightly section of the Downloads page lists the current build, commit, and SHA-256 checksum.",
  },
  {
    question: "Does Flick collect any data?",
    answer:
      "Flick requires no account and has no developer-operated analytics, telemetry, crash reporting, or advertising. Your music library, playlists, play history, and settings stay on your device. If you enable optional features, data goes directly from your device to the service you chose — such as Last.fm, ListenBrainz, lyrics and artwork providers, a network music server, Discord, or a casting receiver — along with standard request data like your IP address. Update checks also contact Google Play or GitHub. The Privacy Policy lists each case.",
  },
  {
    question: "Can I scrobble to Last.fm or ListenBrainz?",
    answer:
      "Yes, both are optional. Credentials are kept in Android Keystore-backed secure storage on your device: Last.fm stores an API key, shared secret, session key, and any pending sign-in token (your Last.fm password is never stored), and ListenBrainz stores your username and user token. Play data is sent directly to the service you enabled.",
  },
  {
    question: "Can I build Flick myself?",
    answer:
      "Yes. You need Flutter and Rust toolchains. Follow the contributing guide: fetch dependencies, then run flutter run --flavor full for a local debug build with the full feature set. Release APKs you distribute yourself need to be signed with your own keystore.",
  },
  {
    question: "Where do I report a bug or request a feature?",
    answer: `Use the GitHub issue tracker at ${ISSUES_URL}. Check existing issues first. For audio problems, include your phone or DAP model, Android version, DAC model and firmware, the file format and sample rate, and the output mode you were using.`,
  },
];

export function FaqPage(): string {
  const items = FAQ_ITEMS.map(
    (item) => `
      <details class="faq-item">
        <summary>${item.question}</summary>
        <p>${item.answer}</p>
      </details>`,
  ).join("\n");

  return ContentPage({
    eyebrow: "Support",
    title: "Frequently asked questions",
    intro:
      "Short answers about playback, downloads, Nightly builds, and privacy. For anything else, open an issue or email us.",
    children: `
      ${items}

      <h2>More help</h2>
      <ul>
        <li><a href="${ISSUES_URL}" target="_blank" rel="noopener">Open an issue on GitHub</a></li>
        <li>Email: <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a></li>
        <li><a href="${PLAY_STORE_URL}" target="_blank" rel="noopener">Flick on Google Play</a></li>
        <li><a href="${BLOB}/CONTRIBUTING.md" target="_blank" rel="noopener">Contributing guide</a></li>
        <li><a href="${BLOB}/docs/RELEASING.md" target="_blank" rel="noopener">Release flavors and channels</a></li>
      </ul>
    `,
  });
}
