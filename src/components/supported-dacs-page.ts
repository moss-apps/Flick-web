import { ContentPage, TableWrap } from "./content-page";
import { USB_DAC_REPORTS } from "../data/usb-dac-compatibility";
import { DISCORD_URL, DISCUSSIONS_URL, NEW_ISSUE_URL, REPO_URL } from "../site";

const BLOB = `${REPO_URL}/blob/main`;

function usbDacTable(): string {
  const rows = USB_DAC_REPORTS.map(
    (report) => `
        <tr>
          <td>${report.model}</td>
          <td>${report.setup ?? "—"}</td>
        </tr>`,
  ).join("");

  return `
    <table>
      <thead>
        <tr>
          <th>DAC model</th>
          <th>Reported setup</th>
        </tr>
      </thead>
      <tbody>${rows}
      </tbody>
    </table>`;
}

function dapTable(): string {
  return `
    <table>
      <thead>
        <tr>
          <th>Device family</th>
          <th>Max rate</th>
          <th>Balanced</th>
          <th>Detection</th>
          <th>Notes</th>
        </tr>
      </thead>
      <tbody>
        <tr><td>FiiO M11 / M15 / M17</td><td>384 kHz</td><td>Yes (4.4&nbsp;mm)</td><td>Automatic</td><td>Mango mode supported</td></tr>
        <tr><td>iBasso DX160–DX340</td><td>384 kHz</td><td>Yes (4.4&nbsp;mm)</td><td>Automatic</td><td>Mango mode supported</td></tr>
        <tr><td>HiBy R3 / R5 / R6 / R8</td><td>384 kHz</td><td>Select models</td><td>Automatic</td><td>—</td></tr>
        <tr><td>Shanling M300</td><td>384 kHz</td><td>No</td><td>Automatic</td><td>—</td></tr>
        <tr><td>Astell&amp;Kern SP / SA / SE</td><td>384 kHz</td><td>Yes (2.5/4.4&nbsp;mm)</td><td>Automatic</td><td>—</td></tr>
        <tr><td>Cayin N3 / N5 / N6 / N7</td><td>384 kHz</td><td>Yes (4.4&nbsp;mm)</td><td>Automatic</td><td>—</td></tr>
        <tr><td>Sony NW-A / NW-WM / NW-ZX</td><td>384 kHz</td><td>Select models</td><td>Model-dependent</td><td>Sony phones excluded</td></tr>
        <tr><td>TempoTec V6 / S3</td><td>384 kHz</td><td>No</td><td>Automatic</td><td>—</td></tr>
        <tr><td>Luxury &amp; Precision P6</td><td>384 kHz</td><td>No</td><td>Automatic</td><td>—</td></tr>
      </tbody>
    </table>`;
}

export function SupportedDacsPage(): string {
  return ContentPage({
    eyebrow: "Hardware",
    title: "Supported DACs & DAPs",
    intro:
      "Flick supports direct USB DAC playback and qualifies internal high-resolution paths on popular digital audio players. The USB DAC list reflects community reports.",
    updated: "December 25, 2026",
    width: "wide",
    children: `
      <p>
        <strong>USB DAC results are community reports from Discord and GitHub.</strong> Results can
        vary by device, firmware, and playback mode. DACs that aren't listed may still work — if
        yours does (or doesn't), sharing a report helps expand this page.
      </p>

      <h2>How detection works</h2>
      <ul>
        <li>
          <strong>USB DACs</strong> are matched at runtime by enumerating USB audio devices and
          inspecting their descriptors for an isochronous audio streaming interface, covering
          UAC&nbsp;2.0 and UAC&nbsp;1.0 devices.
        </li>
        <li>
          <strong>DAPs</strong> are detected through a signature registry of vendor and model
          keywords. When a high-resolution internal path is confirmed, bit-perfect (DAP internal)
          mode is offered.
        </li>
      </ul>

      <h2>Reported working USB DACs</h2>
      ${TableWrap(usbDacTable())}

      <h2>Tested DAPs (bit-perfect internal path)</h2>
      ${TableWrap(dapTable())}

      <h2>DAP detection registry</h2>
      <p>
        Bit-perfect internal playback is offered for these DAP families and model prefixes:
      </p>
      <ul>
        <li><strong>FiiO</strong> — M11, M15, M17, M21, M23, M27, JM21, M0–M8</li>
        <li><strong>iBasso</strong> — DX160–DX340</li>
        <li><strong>HiBy</strong> — R3, R4, R5, R6, R8</li>
        <li><strong>Shanling</strong> — M300</li>
        <li><strong>Astell&amp;Kern</strong> — SA, SP, SE, A&amp;</li>
        <li><strong>Cayin</strong> — N3, N5, N6, N7</li>
        <li><strong>Sony</strong> — NW-A, NW-WM, NW-ZX (model-dependent; Sony phones excluded)</li>
        <li><strong>TempoTec</strong> — V6, S3, Mobi, Sonata, iDSD</li>
        <li><strong>Luxury &amp; Precision</strong> — P6</li>
      </ul>

      <h2>Volume control</h2>
      <p>
        When a DAC exposes standard USB Audio Feature Unit volume controls, Flick can adjust volume
        in hardware. When it doesn't, Flick does not pretend hardware control exists: eligible PCM
        playback uses software volume, while raw DSD, DoP, and passthrough output are never
        software-scaled. Details are in the
        <a href="${BLOB}/docs/uac2/internals.md" target="_blank" rel="noopener">UAC 2.0 internals</a>
        and <a href="${BLOB}/docs/hardware_volume_control.md" target="_blank" rel="noopener">hardware volume control</a> notes.
      </p>

      <h2>Share your result</h2>
      <p>
        When reporting a result, include the DAC model, your device and Android version, your Flick
        version, the playback mode (PCM, DoP, or native DSD), and what happened.
      </p>
      <ul>
        <li>
          <strong>My DAC works:</strong> share your setup on
          <a href="${DISCUSSIONS_URL}" target="_blank" rel="noopener">GitHub Discussions</a>
          or <a href="${DISCORD_URL}" target="_blank" rel="noopener">Discord</a>.
        </li>
        <li>
          <strong>My DAC doesn't work:</strong> open a
          <a href="${NEW_ISSUE_URL}" target="_blank" rel="noopener">GitHub issue</a>.
        </li>
      </ul>
    `,
  });
}
