import { ContentPage } from "./content-page";
import { CONTACT_EMAIL, ISSUES_URL, REPO_URL } from "../site";

const BLOB = `${REPO_URL}/blob/main`;

export function AboutPage(): string {
  return ContentPage({
    eyebrow: "About",
    title: "An audiophile player that doesn't fight your DAC",
    intro:
      "Flick is an open-source Android music player made by Moss Laboratories and Flick Contributors, with a custom Rust audio engine for USB DACs, DSD, and local music libraries.",
    children: `
      <p>
        Android normally sends music through a system mixer that resamples and mixes audio with
        other sounds on the phone. Flick's Rust engine can talk directly to USB Audio Class 2.0
        DACs over isochronous USB transfers, avoiding that mixer on a direct USB output path. On
        supported DAPs it uses Oboe/AAudio exclusive mode for internal output, with a fallback to
        the standard Android audio pipeline when exclusive output isn't available.
      </p>
      <p>
        With EQ, DSP, and volume processing disabled, unaltered 16-bit and 24-bit PCM on the direct
        USB path avoids software resampling, and Flick also supports native DSD and DoP. Flick
        reports clock lock, payload health, and USB transport continuity rather than claiming to
        measure byte-for-byte delivery at the DAC.
        <a href="${BLOB}/docs/audio/playback-fidelity.md" target="_blank" rel="noopener">Read the playback fidelity notes</a>.
      </p>

      <h2>What's in it</h2>
      <ul>
        <li><strong>Output paths:</strong> direct UAC 2.0 USB DAC playback, native DSD and DoP (DSF, DFF including DST, WavPack DSD), and DAP hi-res output via Oboe/AAudio exclusive mode.</li>
        <li><strong>DSP and playback:</strong> 31-band parametric EQ with AutoEq presets, compressor/limiter, convolution reverb from impulse response files, crossfade, and gapless playback.</li>
        <li><strong>Library and sources:</strong> MediaStore differential sync, removable storage through SAF, CUE sheets and EAC rip logs, tag editing with SAF writeback, duplicate detection, and network sources (Subsonic, Jellyfin/Emby, WebDAV, UPnP/DLNA, SMB).</li>
        <li><strong>Lyrics and listening tools:</strong> synced lyrics from LRCLIB, lyrics.ovh, Better Lyrics (KuGou and QQ Music), and lrc.red, a timestamp editor, offline romanization, .lrc export, Last.fm and ListenBrainz scrobbling, and star ratings.</li>
        <li><strong>Extras:</strong> Flick Replay listening recaps, mini, compact, and full-size home screen widgets, adaptive theming, sleep timer, waveform seekbar, six-style FFT visualizer, vinyl and CD player views, Discord Rich Presence, and casting.</li>
      </ul>
      <p>No ads, no developer-run tracking, and no paid tier. See <a href="/downloads">Downloads</a> and <a href="/release-notes">Release notes</a> for current builds.</p>

      <h2>How it's built</h2>
      <ul>
        <li><strong>Flutter + Riverpod</strong> for the interface, with <code>just_audio</code> and <code>Isar</code> for playback plumbing and local queries.</li>
        <li><strong>Rust</strong> for the audio engine and metadata work, using <code>Symphonia</code>, <code>rusb</code>, <code>cpal</code>/Oboe, and <code>lofty</code>, bridged to Dart with <code>flutter_rust_bridge</code>.</li>
        <li><strong>Custom UAC 2.0 implementation</strong> over isochronous USB transfers for external DACs.</li>
        <li><strong>Oboe/AAudio exclusive mode</strong> with device qualification for DAPs that expose a high-resolution internal path.</li>
      </ul>
      <p>The engineering notes are public:</p>
      <ul>
        <li><a href="${BLOB}/docs/audio/playback-fidelity.md" target="_blank" rel="noopener">Playback fidelity notes</a></li>
        <li><a href="${BLOB}/docs/DSD_ARCHITECTURE.md" target="_blank" rel="noopener">DSD architecture</a></li>
        <li><a href="${BLOB}/docs/LIBRARY_SCAN_ARCHITECTURE.md" target="_blank" rel="noopener">Library scan architecture</a></li>
        <li><a href="${BLOB}/docs/uac2/overview.md" target="_blank" rel="noopener">UAC 2.0 overview</a> and <a href="${BLOB}/docs/uac2/internals.md" target="_blank" rel="noopener">internals</a></li>
        <li><a href="${BLOB}/docs/hardware_volume_control.md" target="_blank" rel="noopener">Hardware volume control</a></li>
        <li><a href="${BLOB}/docs/scanning_benchmark05092026.md" target="_blank" rel="noopener">Library scan benchmark</a></li>
        <li><a href="${BLOB}/docs/RELEASING.md" target="_blank" rel="noopener">Release flavors and channels</a></li>
      </ul>

      <h2>Project status</h2>
      <p>
        Flick is under active development with three build tracks:
      </p>
      <ul>
        <li><strong>Google Play</strong> ships the <code>play</code> flavor, which updates through Google Play and uses scoped storage without All Files Access.</li>
        <li><strong>GitHub Releases</strong> ship the <code>full</code> flavor as tagged builds (currently beta-numbered, such as <code>0.24.0-beta.1</code>), with All Files Access and GitHub-based updates.</li>
        <li><strong><a href="/downloads#nightly">Flick Nightly</a></strong> is a rolling arm64 test build from <code>main</code> in its own app package, for testing changes before a tagged release.</li>
      </ul>
      <p>
        APIs, settings, and device support can change between versions. Report bugs on the
        <a href="${ISSUES_URL}" target="_blank" rel="noopener">issue tracker</a>.
      </p>

      <h2>Who makes it</h2>
      <p>
        Flick is made by <strong>Moss Laboratories and Flick Contributors</strong>. It belongs to
        the Moss ecosystem alongside
        <a href="https://github.com/moss-apps/Latch" target="_blank" rel="noopener">Latch</a>,
        which can hand local playback off to Flick on-device. The source lives at
        <a href="${REPO_URL}" target="_blank" rel="noopener">${REPO_URL.replace("https://", "")}</a>
        under the MIT License.
      </p>

      <h2>Contact</h2>
      <ul>
        <li><strong>Email</strong>: <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a></li>
        <li><strong>Issues</strong>: <a href="${ISSUES_URL}" target="_blank" rel="noopener">${ISSUES_URL.replace("https://", "")}</a></li>
      </ul>
    `,
  });
}
