import { LATEST_RELEASE_URL, PLAY_STORE_URL, REPO_NAME, REPO_OWNER } from "../site";

const RELEASES_PER_PAGE = 100;
const MAX_RELEASE_PAGES = 10;
const QR_CODE_SIZE = 160;
const DAY_IN_MS = 24 * 60 * 60 * 1000;
const API_CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes
const CONTRIBUTOR_STATS_RETRY_MS = 700;
const CONTRIBUTOR_PAGE_SIZE = 100;
const MAX_CONTRIBUTOR_PAGES = 10;
const CONTRIBUTOR_CACHE_KEY = "flick-api-contributors-v2";

async function githubApiFetch(path: string, qs?: string): Promise<Response> {
  const params = new URLSearchParams({ path });
  if (qs) params.set("qs", qs);
  return fetch(`/api/github-proxy?${params.toString()}`);
}

const PERIOD_DAYS = {
  "30d": 30,
  "90d": 90,
  "180d": 180,
  "365d": 365,
} as const;

const PERIOD_LABELS = {
  "30d": "30 days",
  "90d": "90 days",
  "180d": "180 days",
  "365d": "1 year",
  all: "all time",
} as const;

const numberFormatter = new Intl.NumberFormat("en-US");
const fullDateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});
const shortDateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
});
const monthDateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  year: "numeric",
});

type ChartPeriod = keyof typeof PERIOD_LABELS;
type BucketResolution = "day" | "week" | "month";
type TimelineChartMode = "desktop" | "mobile";

interface GitHubReleaseAsset {
  browser_download_url: string;
  download_count?: number;
  name: string;
  size?: number;
}

interface GitHubRelease {
  assets?: GitHubReleaseAsset[];
  body?: string;
  draft?: boolean;
  html_url?: string;
  name?: string;
  prerelease?: boolean;
  published_at?: string;
  tag_name: string;
}

interface GitHubRepositoryInfo {
  stargazers_count?: number;
}

interface GitHubContributor {
  avatar_url: string;
  contributions: number;
  html_url: string;
  login: string;
}

type ContributorCollageDensity = "xl" | "lg" | "md" | "sm" | "xs";

const CONTRIBUTOR_COLLAGE_SIZES: Record<
  ContributorCollageDensity,
  { mobile: number; desktop: number }
> = {
  xl: { mobile: 56, desktop: 88 },
  lg: { mobile: 48, desktop: 72 },
  md: { mobile: 40, desktop: 56 },
  sm: { mobile: 36, desktop: 44 },
  xs: { mobile: 32, desktop: 36 },
};

interface GitHubContributorWeek {
  c?: number;
  w?: number;
}

interface GitHubContributorStats {
  author?: {
    login?: string | null;
  } | null;
  total?: number;
  weeks?: GitHubContributorWeek[];
}

interface TimelineBarPoint {
  detail: string;
  shortLabel: string;
  value: number;
}

interface ReleaseBodyImage {
  alt: string;
  height?: number;
  src: string;
  width?: number;
}

interface ReleaseBodyImageParseResult {
  images: ReleaseBodyImage[];
  remainingText: string;
}

interface TimelineChartLayout {
  chartHeight: number;
  chartWidth: number;
  emptyMinHeightClass: string;
  labelFrequency: number;
  maxBarWidth: number;
  minBarWidth: number;
  mode: TimelineChartMode;
  paddingBottom: number;
  paddingLeft: number;
  paddingRight: number;
  paddingTop: number;
  showScrollHint: boolean;
  svgClassName: string;
  xAxisFontSize: number;
  yAxisFontSize: number;
}

const releaseCachePromises = new Map<string, Promise<GitHubRelease[]>>();
let repositoryInfoCachePromise: Promise<GitHubRepositoryInfo> | null = null;
let contributorCachePromise: Promise<GitHubContributor[]> | null = null;
let contributorStatsCachePromise: Promise<GitHubContributorStats[]> | null = null;
let activeReleasePeriod: ChartPeriod = "90d";
let releaseNotesResizeListenerBound = false;
let releaseNotesResizeTimer = 0;

function readApiCache<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const entry: { ts: number; data: T } = JSON.parse(raw);
    if (Date.now() - entry.ts > API_CACHE_TTL_MS) {
      localStorage.removeItem(key);
      return null;
    }
    return entry.data;
  } catch {
    return null;
  }
}

function writeApiCache<T>(key: string, data: T): void {
  try {
    localStorage.setItem(key, JSON.stringify({ ts: Date.now(), data }));
  } catch {
    // Storage full or unavailable — ignore
  }
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function formatCount(value: number): string {
  return numberFormatter.format(value);
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function isGitHubUrl(url: string): boolean {
  const hostname = parseExternalHttpsUrl(url)?.hostname;
  return Boolean(
    hostname &&
    (hostname === "github.com" ||
      hostname.endsWith(".github.com") ||
      hostname.endsWith(".githubusercontent.com")),
  );
}

function setTextContent(id: string, value: string): void {
  const element = document.getElementById(id);
  if (element) {
    element.textContent = value;
  }
}

function setInnerHtml(id: string, value: string): void {
  const element = document.getElementById(id);
  if (element) {
    element.innerHTML = value;
  }
}

function renderRepositoryStars(starCount?: number): void {
  const formattedCount = typeof starCount === "number" ? formatCount(starCount) : "--";

  setTextContent("repo-star-count", formattedCount);
  setTextContent("release-repo-star-count", formattedCount);
}

function renderContributorCount(count?: number): void {
  const formattedCount = typeof count === "number" ? formatCount(count) : "--";
  setTextContent("contributor-count", formattedCount);
  setTextContent("release-contributor-total", formattedCount);
}

function getReleaseCacheKey(owner: string, repo: string): string {
  return `flick-api-releases:${owner.toLowerCase()}/${repo.toLowerCase()}`;
}

function getRepositoryReleasePageUrl(
  owner: string,
  repo: string,
  tagName?: string,
): string {
  if (!tagName) {
    return `https://github.com/${owner}/${repo}/releases`;
  }

  return `https://github.com/${owner}/${repo}/releases/tag/${encodeURIComponent(tagName)}`;
}

function getReleasePageUrl(tagName?: string): string {
  return getRepositoryReleasePageUrl(REPO_OWNER, REPO_NAME, tagName);
}

const NIGHTLY_TAG = "canary";
const NIGHTLY_APK_NAME = "flick-nightly-arm64.apk";
const NIGHTLY_DIRECT_APK_FALLBACK_URL = `https://github.com/${REPO_OWNER}/${REPO_NAME}/releases/download/${NIGHTLY_TAG}/${NIGHTLY_APK_NAME}`;

function isNightlyRelease(release: GitHubRelease): boolean {
  return (
    release.tag_name === NIGHTLY_TAG ||
    /<!--\s*flick-canary-version:/i.test(release.body ?? "")
  );
}

function getReleaseChannelLabel(release: GitHubRelease): string {
  if (isNightlyRelease(release)) return "Nightly";
  if (/-beta\./i.test(release.tag_name)) return "Beta";
  if (release.prerelease) return "Pre-release";
  return "Release";
}

function getPreferredRelease(
  releases: GitHubRelease[],
  preferredTag?: string,
): GitHubRelease | null {
  if (preferredTag) {
    const taggedRelease = releases.find(
      (release) => release.tag_name === preferredTag && !isNightlyRelease(release),
    );
    if (taggedRelease) return taggedRelease;
  }

  return (
    releases.find((release) => !isNightlyRelease(release) && !release.prerelease) ?? null
  );
}

function getNightlyRelease(releases: GitHubRelease[]): GitHubRelease | null {
  return releases.find((release) => isNightlyRelease(release)) ?? null;
}

let qrCodeLibraryPromise: Promise<typeof import("qrcode").default> | null = null;

async function renderDownloadQrCode(
  elementId: string,
  downloadUrl: string,
  altText: string,
): Promise<void> {
  const qrContainer = document.getElementById(elementId);
  if (!qrContainer) return;

  try {
    const QRCode = await (qrCodeLibraryPromise ??= import("qrcode").then(
      (mod) => mod.default,
    ));
    const qrMarkup = await QRCode.toString(downloadUrl, {
      color: {
        dark: "#101010",
        light: "#FFFFFFFF",
      },
      errorCorrectionLevel: "M",
      margin: 1,
      type: "svg",
      width: QR_CODE_SIZE,
    });

    qrContainer.innerHTML = qrMarkup;
    const svg = qrContainer.querySelector("svg");
    if (svg) {
      svg.setAttribute("aria-label", altText);
      svg.setAttribute("focusable", "false");
      svg.setAttribute("role", "img");
      svg.setAttribute("class", "h-full w-full");
    }
  } catch {
    qrContainer.textContent = "QR unavailable";
  }
}

function getReleaseApkAssets(release: GitHubRelease): GitHubReleaseAsset[] {
  const assets = Array.isArray(release.assets) ? release.assets : [];
  return assets.filter((asset) => /\.apk$/i.test(asset.name));
}

function getTrackedAssets(release: GitHubRelease): GitHubReleaseAsset[] {
  return getReleaseApkAssets(release);
}

function getRegularApkAsset(release: GitHubRelease): GitHubReleaseAsset | null {
  const apks = getReleaseApkAssets(release);
  return (
    apks.find((asset) => /universal/i.test(asset.name)) ??
    apks.find((asset) => /official-full|[-_]full\.apk$/i.test(asset.name)) ??
    apks.find((asset) => !/arm64|armeabi|x86_64|x86/i.test(asset.name)) ??
    apks[0] ??
    null
  );
}

function getNightlyApkAsset(release: GitHubRelease): GitHubReleaseAsset | null {
  const apks = getReleaseApkAssets(release);
  return (
    apks.find((asset) => asset.name === NIGHTLY_APK_NAME) ??
    apks.find((asset) => /arm64/i.test(asset.name)) ??
    null
  );
}

function formatReleaseAssetSize(size?: number): string {
  if (typeof size !== "number" || size <= 0) {
    return "Size unavailable";
  }

  const sizeInMb = size / (1024 * 1024);
  if (sizeInMb >= 1024) {
    return `${(sizeInMb / 1024).toFixed(2)} GB`;
  }

  return `${sizeInMb.toFixed(1)} MB`;
}

function getReleaseDownloadTotal(release: GitHubRelease): number {
  return getTrackedAssets(release).reduce((total, asset) => {
    return total + (typeof asset.download_count === "number" ? asset.download_count : 0);
  }, 0);
}

function getReleaseDownloadUrl(release: GitHubRelease): string {
  const asset = isNightlyRelease(release)
    ? getNightlyApkAsset(release)
    : getRegularApkAsset(release);
  const url = asset?.browser_download_url;
  if (url && isGitHubUrl(url)) return url;
  if (release.html_url && isGitHubUrl(release.html_url)) return release.html_url;
  return getReleasePageUrl(release.tag_name);
}

function getReleasePublishedTimestamp(release: GitHubRelease): number {
  if (!release.published_at) return 0;

  const publishedAt = new Date(release.published_at).getTime();
  return Number.isFinite(publishedAt) ? publishedAt : 0;
}

function getReleaseTitle(release: GitHubRelease): string {
  return release.name?.trim() || release.tag_name;
}

function getChartPeriodStart(period: ChartPeriod, now = Date.now()): number {
  if (period === "all") return 0;
  return now - PERIOD_DAYS[period] * DAY_IN_MS;
}

function getPeriodRangeLabel(period: ChartPeriod): string {
  return period === "all" ? "all time" : `the last ${PERIOD_LABELS[period]}`;
}

function getChartMax(maxValue: number): number {
  if (maxValue <= 1) return 1;

  const magnitude = 10 ** Math.floor(Math.log10(maxValue));
  const normalized = maxValue / magnitude;

  if (normalized <= 1) return magnitude;
  if (normalized <= 2) return 2 * magnitude;
  if (normalized <= 5) return 5 * magnitude;
  return 10 * magnitude;
}

function bindDownloadButton(linkId: string, downloadUrl: string): void {
  const element = document.getElementById(linkId);
  if (!element) return;

  if (element instanceof HTMLAnchorElement) {
    element.href = downloadUrl;
    element.onclick = null;
    return;
  }

  (element as HTMLButtonElement).onclick = () => {
    window.open(downloadUrl, "_blank", "noopener");
  };
}

function getBucketResolution(period: ChartPeriod): BucketResolution {
  if (period === "30d" || period === "90d") return "day";
  if (period === "180d") return "week";
  return "month";
}

function getBucketStart(timestamp: number, resolution: BucketResolution): number {
  const date = new Date(timestamp);
  date.setHours(0, 0, 0, 0);

  if (resolution === "week") {
    const day = date.getDay();
    const daysFromMonday = (day + 6) % 7;
    date.setDate(date.getDate() - daysFromMonday);
  }

  if (resolution === "month") {
    date.setDate(1);
  }

  return date.getTime();
}

function addBucketStep(timestamp: number, resolution: BucketResolution): number {
  const date = new Date(timestamp);

  if (resolution === "day") {
    date.setDate(date.getDate() + 1);
    return date.getTime();
  }

  if (resolution === "week") {
    date.setDate(date.getDate() + 7);
    return date.getTime();
  }

  date.setMonth(date.getMonth() + 1);
  return date.getTime();
}

function formatBucketShortLabel(timestamp: number, resolution: BucketResolution): string {
  if (resolution === "month") {
    return monthDateFormatter.format(timestamp);
  }

  return shortDateFormatter.format(timestamp);
}

function formatBucketDetail(timestamp: number, resolution: BucketResolution): string {
  if (resolution === "week") {
    return `Week of ${fullDateFormatter.format(timestamp)}`;
  }

  if (resolution === "month") {
    return monthDateFormatter.format(timestamp);
  }

  return fullDateFormatter.format(timestamp);
}

function getReleasesInPeriod(
  releases: GitHubRelease[],
  period: ChartPeriod,
): GitHubRelease[] {
  const periodStart = getChartPeriodStart(period);

  return releases.filter((release) => {
    if (period === "all") return true;
    return getReleasePublishedTimestamp(release) >= periodStart;
  });
}

function buildGitHubDownloadTimeline(
  releases: GitHubRelease[],
  period: ChartPeriod,
): TimelineBarPoint[] {
  return getReleasesInPeriod(releases, period)
    .filter((release) => getReleasePublishedTimestamp(release) > 0)
    .sort(
      (left, right) =>
        getReleasePublishedTimestamp(left) - getReleasePublishedTimestamp(right),
    )
    .map((release) => {
      const publishedTimestamp = getReleasePublishedTimestamp(release);
      return {
        detail: `${getReleaseTitle(release)} • ${fullDateFormatter.format(
          publishedTimestamp,
        )}`,
        shortLabel: shortDateFormatter.format(publishedTimestamp),
        value: getReleaseDownloadTotal(release),
      };
    });
}

function getContributorFirstContributionTimestamps(
  contributorStats: GitHubContributorStats[],
): number[] {
  return contributorStats
    .map((stat) => {
      const firstActiveWeek = stat.weeks?.find((week) => {
        return typeof week.w === "number" && typeof week.c === "number" && week.c > 0;
      });

      if (!firstActiveWeek || typeof firstActiveWeek.w !== "number") {
        return 0;
      }

      return firstActiveWeek.w * 1000;
    })
    .filter((timestamp) => Number.isFinite(timestamp) && timestamp > 0)
    .sort((left, right) => left - right);
}

function buildContributorTimeline(
  contributorStats: GitHubContributorStats[],
  period: ChartPeriod,
): TimelineBarPoint[] {
  const timestamps = getContributorFirstContributionTimestamps(contributorStats);
  if (timestamps.length === 0) return [];

  const resolution = getBucketResolution(period);
  const now = Date.now();
  const rawStart = period === "all" ? timestamps[0] : getChartPeriodStart(period, now);
  const start = getBucketStart(rawStart, resolution);
  const end = getBucketStart(now, resolution);
  const countsByBucket = new Map<number, number>();

  timestamps
    .filter((timestamp) => timestamp <= now)
    .forEach((timestamp) => {
      const bucketStart = getBucketStart(timestamp, resolution);
      countsByBucket.set(bucketStart, (countsByBucket.get(bucketStart) ?? 0) + 1);
    });

  let runningTotal = timestamps.filter((timestamp) => timestamp < start).length;
  const points: TimelineBarPoint[] = [];

  for (let cursor = start; cursor <= end; cursor = addBucketStep(cursor, resolution)) {
    runningTotal += countsByBucket.get(cursor) ?? 0;
    points.push({
      detail: `${formatBucketDetail(cursor, resolution)} • ${formatCount(
        runningTotal,
      )} contributors total`,
      shortLabel: formatBucketShortLabel(cursor, resolution),
      value: runningTotal,
    });
  }

  return points;
}

function getTimelineFinalValue(points: TimelineBarPoint[]): number {
  return points.length > 0 ? points[points.length - 1].value : 0;
}

function isMobileChartViewport(): boolean {
  return window.matchMedia("(max-width: 767px)").matches;
}

function getTimelineChartLayout(
  containerWidth: number,
  pointsLength: number,
): TimelineChartLayout {
  const safeContainerWidth = Math.max(containerWidth, 320);
  const safePointCount = Math.max(pointsLength, 1);

  if (isMobileChartViewport()) {
    const paddingLeft = 50;
    const paddingRight = 24;
    const slotWidth =
      safePointCount <= 5
        ? 70
        : safePointCount <= 10
          ? 58
          : safePointCount <= 18
            ? 50
            : 44;
    const chartWidth = Math.max(
      safeContainerWidth,
      paddingLeft + paddingRight + safePointCount * slotWidth,
    );
    const targetLabelCount = Math.min(safePointCount, 8);

    return {
      chartHeight: 300,
      chartWidth,
      emptyMinHeightClass: "min-h-[300px]",
      labelFrequency: Math.max(1, Math.ceil(safePointCount / targetLabelCount)),
      maxBarWidth: 30,
      minBarWidth: 18,
      mode: "mobile",
      paddingBottom: 68,
      paddingLeft,
      paddingRight,
      paddingTop: 18,
      showScrollHint: chartWidth > safeContainerWidth + 24,
      svgClassName: "block h-[300px] w-auto max-w-none",
      xAxisFontSize: 11,
      yAxisFontSize: 11,
    };
  }

  const targetLabelCount = Math.min(safePointCount, 7);

  return {
    chartHeight: 380,
    chartWidth: safeContainerWidth,
    emptyMinHeightClass: "min-h-[340px] md:min-h-[380px]",
    labelFrequency: Math.max(1, Math.ceil(safePointCount / targetLabelCount)),
    maxBarWidth: 52,
    minBarWidth: 14,
    mode: "desktop",
    paddingBottom: 60,
    paddingLeft: 60,
    paddingRight: 28,
    paddingTop: 24,
    showScrollHint: false,
    svgClassName: "block w-full h-auto",
    xAxisFontSize: 11,
    yAxisFontSize: 11,
  };
}

function getTimelineEmptyStateMarkup(containerWidth: number, emptyLabel: string): string {
  const layout = getTimelineChartLayout(containerWidth, 0);

  return `
    <div class="${layout.emptyMinHeightClass} rounded-xl border border-dashed border-white/10 bg-black/15 flex items-center justify-center text-center px-6 text-sm text-gray-500">
      ${emptyLabel}
    </div>`;
}

function renderTimelineEmptyState(containerId: string, emptyLabel: string): void {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.innerHTML = getTimelineEmptyStateMarkup(container.clientWidth, emptyLabel);
}

function renderTimelineChart(
  containerId: string,
  points: TimelineBarPoint[],
  options: {
    accentColor: string;
    chartType?: "bar" | "line";
    emptyLabel: string;
    unitLabel: string;
  },
): void {
  const container = document.getElementById(containerId);
  if (!container) return;

  const containerWidth = Math.max(container.clientWidth, 320);

  if (points.length === 0) {
    container.innerHTML = getTimelineEmptyStateMarkup(containerWidth, options.emptyLabel);
    return;
  }

  const layout = getTimelineChartLayout(containerWidth, points.length);
  const chartWidth = layout.chartWidth;
  const scrollRegionAttributes =
    chartWidth > container.clientWidth
      ? `tabindex="0" role="region" aria-label="${escapeHtml(options.unitLabel)} timeline"`
      : "";
  const chartHeight = layout.chartHeight;
  const paddingTop = layout.paddingTop;
  const paddingRight = layout.paddingRight;
  const paddingBottom = layout.paddingBottom;
  const paddingLeft = layout.paddingLeft;
  const innerWidth = chartWidth - paddingLeft - paddingRight;
  const innerHeight = chartHeight - paddingTop - paddingBottom;
  const maxValue = Math.max(...points.map((point) => point.value), 1);
  const chartMax = getChartMax(maxValue);
  const slotWidth = innerWidth / points.length;
  const chartType = options.chartType ?? "bar";
  const preferredBarWidth = Math.max(
    2,
    Math.min(layout.maxBarWidth, slotWidth * (layout.mode === "mobile" ? 0.5 : 0.56)),
  );
  const minGap = Math.min(
    layout.mode === "mobile" ? 8 : 10,
    Math.max(slotWidth * 0.32, 3),
  );
  const maxBarWidthForGap = Math.max(2, slotWidth - minGap);
  const barWidth = Math.min(
    Math.max(layout.minBarWidth, preferredBarWidth),
    maxBarWidthForGap,
  );
  const labelFrequency = layout.labelFrequency;

  const gridLines = Array.from({ length: 5 }, (_, index) => {
    const value = (chartMax / 4) * index;
    const y = paddingTop + innerHeight - (value / chartMax) * innerHeight;

    return `
      <g>
        <line x1="${paddingLeft}" y1="${y}" x2="${chartWidth - paddingRight}" y2="${y}" stroke="rgba(255,255,255,0.08)" stroke-width="1" />
        <text x="${paddingLeft - 10}" y="${y + 4}" fill="#9CA3AF" text-anchor="end" font-size="${layout.yAxisFontSize}">
          ${formatCount(Math.round(value))}
        </text>
      </g>`;
  }).join("");

  const bars = points
    .map((point, index) => {
      const scaledHeight = point.value > 0 ? (point.value / chartMax) * innerHeight : 0;
      const displayHeight = point.value > 0 ? scaledHeight : 2;
      const x = paddingLeft + index * slotWidth + (slotWidth - barWidth) / 2;
      const y = paddingTop + innerHeight - displayHeight;
      const shouldRenderLabel =
        index % labelFrequency === 0 || index === points.length - 1;
      const labelAnchor =
        points.length > 1 && index === points.length - 1 ? "end" : "middle";
      const labelX = labelAnchor === "end" ? chartWidth - paddingRight : x + barWidth / 2;

      return `
        <g>
          <title>${escapeHtml(
            `${point.detail}: ${formatCount(point.value)} ${options.unitLabel}`,
          )}</title>
          <rect
            x="${x}"
            y="${y}"
            width="${barWidth}"
            height="${displayHeight}"
            rx="${Math.min(8, barWidth / 2)}"
            fill="${options.accentColor}"
            fill-opacity="${point.value > 0 ? 0.88 : 0.18}"
          />
          ${
            shouldRenderLabel
              ? `
                <text
                  x="${labelX}"
                  y="${chartHeight - 18}"
                  fill="#9CA3AF"
                  text-anchor="${labelAnchor}"
                  font-size="${layout.xAxisFontSize}"
                >
                  ${escapeHtml(point.shortLabel)}
                </text>`
              : ""
          }
        </g>`;
    })
    .join("");

  const linePoints = points.map((point, index) => {
    const x = paddingLeft + index * slotWidth + slotWidth / 2;
    const y = paddingTop + innerHeight - (point.value / chartMax) * innerHeight;
    return { ...point, x, y };
  });

  const lineAreaGradientId = `${containerId}-line-area`;
  const linePath =
    linePoints.length > 1
      ? linePoints
          .map((point, index) => {
            const command = index === 0 ? "M" : "L";
            return `${command} ${point.x} ${point.y}`;
          })
          .join(" ")
      : "";
  const areaBaselineY = paddingTop + innerHeight;
  const lineAreaPath =
    linePoints.length > 1
      ? `${linePath} L ${linePoints[linePoints.length - 1].x} ${areaBaselineY} L ${linePoints[0].x} ${areaBaselineY} Z`
      : "";
  const lineLabels = linePoints
    .map((point, index) => {
      const shouldRenderLabel =
        index % labelFrequency === 0 || index === linePoints.length - 1;
      if (!shouldRenderLabel) return "";
      const labelAnchor =
        linePoints.length > 1 && index === linePoints.length - 1 ? "end" : "middle";

      return `
        <text
          x="${point.x}"
          y="${chartHeight - 18}"
          fill="#9CA3AF"
          text-anchor="${labelAnchor}"
          font-size="${layout.xAxisFontSize}"
        >
          ${escapeHtml(point.shortLabel)}
        </text>`;
    })
    .join("");
  const lineMarkers = linePoints
    .map((point) => {
      const markerRadius = layout.mode === "mobile" ? 3 : 4;
      const hitRadius = layout.mode === "mobile" ? 10 : 12;

      return `
        <g>
          <title>${escapeHtml(
            `${point.detail}: ${formatCount(point.value)} ${options.unitLabel}`,
          )}</title>
          <circle
            cx="${point.x}"
            cy="${point.y}"
            r="${hitRadius}"
            fill="transparent"
          />
          <circle
            cx="${point.x}"
            cy="${point.y}"
            r="${markerRadius}"
            fill="${options.accentColor}"
            stroke="rgba(16,16,16,0.92)"
            stroke-width="2"
          />
        </g>`;
    })
    .join("");
  const lineMarkup = `
    <defs>
      <linearGradient id="${lineAreaGradientId}" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0%" stop-color="${options.accentColor}" stop-opacity="0.08" />
        <stop offset="100%" stop-color="${options.accentColor}" stop-opacity="0" />
      </linearGradient>
    </defs>
    ${
      lineAreaPath
        ? `<path d="${lineAreaPath}" fill="url(#${lineAreaGradientId})" />`
        : ""
    }
    ${
      linePath
        ? `<path d="${linePath}" fill="none" stroke="${options.accentColor}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />`
        : ""
    }
    ${lineMarkers}
    ${lineLabels}`;

  const svgMarkup = `
    <svg
      viewBox="0 0 ${chartWidth} ${chartHeight}"
      width="${chartWidth}"
      height="${chartHeight}"
      class="${layout.svgClassName}"
      aria-label="Timeline chart"
      role="img"
    >
      ${gridLines}
      ${chartType === "line" ? lineMarkup : bars}
    </svg>`;

  container.innerHTML =
    layout.mode === "mobile"
      ? `
        <div class="w-full">
          <div ${scrollRegionAttributes} class="w-full overflow-x-auto pb-2 [scrollbar-color:rgba(255,255,255,0.18)_transparent] [scrollbar-width:thin]">
            ${svgMarkup}
          </div>
          ${
            layout.showScrollHint
              ? '<p class="mt-3 text-xs text-gray-500 md:hidden">Swipe horizontally to view the full timeline</p>'
              : ""
          }
        </div>`
      : svgMarkup;
}

function getTimelineRangeLabel(points: TimelineBarPoint[]): string {
  if (points.length === 0) return "No data";
  if (points.length === 1) return points[0].shortLabel;

  return `${points[0].shortLabel} to ${points[points.length - 1].shortLabel}`;
}

function renderGitHubDownloadCount(releases: GitHubRelease[]): void {
  const totalDownloads = releases.reduce((sum, release) => {
    return sum + getReleaseDownloadTotal(release);
  }, 0);

  setTextContent("github-download-count", formatCount(totalDownloads));
  setTextContent("release-total-downloads", formatCount(totalDownloads));
}

function parseExternalHttpsUrl(rawValue: string): URL | null {
  try {
    const parsedUrl = new URL(rawValue.trim());
    if (parsedUrl.protocol !== "https:" || parsedUrl.username || parsedUrl.password) {
      return null;
    }

    return parsedUrl;
  } catch {
    return null;
  }
}

function parsePositiveInteger(rawValue?: string): number | undefined {
  if (!rawValue) return undefined;

  const parsedValue = Number.parseInt(rawValue, 10);
  if (!Number.isFinite(parsedValue) || parsedValue <= 0) {
    return undefined;
  }

  return parsedValue;
}

function parseHtmlTagAttributes(tagMarkup: string): Map<string, string> {
  const attributes = new Map<string, string>();
  const attributePattern =
    /([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/g;

  for (const match of tagMarkup.matchAll(attributePattern)) {
    const attributeName = match[1]?.toLowerCase();
    const attributeValue = match[2] ?? match[3] ?? match[4] ?? "";
    if (!attributeName) continue;
    attributes.set(attributeName, attributeValue);
  }

  return attributes;
}

function parseHtmlImageTag(tagMarkup: string): ReleaseBodyImage | null {
  const attributes = parseHtmlTagAttributes(tagMarkup);
  const src = parseExternalHttpsUrl(attributes.get("src") ?? "")?.href;
  if (!src) return null;

  return {
    alt: attributes.get("alt")?.trim() || "Release image",
    height: parsePositiveInteger(attributes.get("height")),
    src,
    width: parsePositiveInteger(attributes.get("width")),
  };
}

function parseMarkdownImageToken(markup: string): ReleaseBodyImage | null {
  const match = markup.match(/^!\[([^\]]*)\]\((https?:\/\/[^)\s]+)(?:\s+"([^"]*)")?\)$/);
  if (!match) return null;

  const src = parseExternalHttpsUrl(match[2])?.href;
  if (!src) return null;

  return {
    alt: match[1]?.trim() || match[3]?.trim() || "Release image",
    src,
  };
}

function looksLikeImageUrl(rawUrl: string): boolean {
  try {
    const parsedUrl = new URL(rawUrl);
    const pathname = parsedUrl.pathname.toLowerCase();

    return (
      /\.(apng|avif|bmp|gif|jpe?g|png|svg|webp)$/i.test(pathname) ||
      pathname.includes("/user-attachments/assets/") ||
      parsedUrl.hostname.endsWith("githubusercontent.com")
    );
  } catch {
    return false;
  }
}

function parseStandaloneImageUrl(rawToken: string): ReleaseBodyImage | null {
  const trimmedToken = rawToken.trim().replace(/^<|>$/g, "");
  const src = parseExternalHttpsUrl(trimmedToken)?.href;
  if (!src || !looksLikeImageUrl(src)) return null;

  return {
    alt: "Release image",
    src,
  };
}

function normalizeInlineText(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

function extractHtmlImagesFromLine(line: string): ReleaseBodyImageParseResult | null {
  const matches = [...line.matchAll(/<img\b[^>]*\/?>/gi)];
  if (matches.length === 0) return null;

  const images = matches
    .map((match) => parseHtmlImageTag(match[0]))
    .filter((image): image is ReleaseBodyImage => image !== null);

  if (images.length === 0) return null;

  return {
    images,
    remainingText: normalizeInlineText(line.replace(/<img\b[^>]*\/?>/gi, " ")),
  };
}

function extractMarkdownImagesFromLine(line: string): ReleaseBodyImageParseResult | null {
  const tokenPattern = /!\[[^\]]*\]\((https?:\/\/[^)\s]+)(?:\s+"[^"]*")?\)/g;
  const matches = [...line.matchAll(tokenPattern)];
  if (matches.length === 0) return null;

  const images = matches
    .map((match) => parseMarkdownImageToken(match[0]))
    .filter((image): image is ReleaseBodyImage => image !== null);

  if (images.length === 0) return null;

  return {
    images,
    remainingText: normalizeInlineText(line.replace(tokenPattern, " ")),
  };
}

function extractStandaloneImageUrlsFromLine(line: string): ReleaseBodyImage[] | null {
  const tokens = line
    .trim()
    .split(/\s+/)
    .map((token) => token.trim())
    .filter(Boolean);

  if (tokens.length === 0) return null;

  const images = tokens
    .map((token) => parseStandaloneImageUrl(token))
    .filter((image): image is ReleaseBodyImage => image !== null);

  return images.length === tokens.length ? images : null;
}

function renderReleaseImageGallery(images: ReleaseBodyImage[]): string {
  const galleryGridClass =
    images.length === 1
      ? "grid-cols-1 max-w-md"
      : images.length === 2
        ? "grid-cols-1 sm:grid-cols-2"
        : "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3";

  return `
    <div class="grid ${galleryGridClass} gap-3">
      ${images
        .map((image) => {
          const dimensionAttributes = [
            image.width ? `width="${image.width}"` : "",
            image.height ? `height="${image.height}"` : "",
          ]
            .filter(Boolean)
            .join(" ");

          return `
            <a
              href="${escapeHtml(image.src)}"
              target="_blank"
              rel="noopener"
              class="group block rounded-xl border border-white/10 bg-black/25 p-2 transition-colors hover:border-white/20"
            >
              <img
                src="${escapeHtml(image.src)}"
                alt="${escapeHtml(image.alt)}"
                ${dimensionAttributes}
                loading="lazy"
                decoding="async"
                class="h-auto w-full rounded-lg bg-[#0d0d0d]"
              />
            </a>`;
        })
        .join("")}
    </div>`;
}

function formatInlineMarkdown(value: string): string {
  const tokens = /(!?)\[([^\]]*)\]\((https?:\/\/[^)\s]+)\)|`([^`]+)`|\*\*([^*]+)\*\*/gi;
  let html = "";
  let offset = 0;

  // Format source text only; later Markdown tokens must never rewrite generated HTML.
  for (const match of value.matchAll(tokens)) {
    const [token, image, label, rawUrl, code, bold] = match;
    html += escapeHtml(value.slice(offset, match.index));
    offset = match.index + token.length;

    if (code !== undefined) {
      html += `<code class="rounded-md bg-white/10 px-1.5 py-0.5 text-[0.92em] text-white">${escapeHtml(code)}</code>`;
    } else if (bold !== undefined) {
      html += `<strong class="font-semibold text-white">${escapeHtml(bold)}</strong>`;
    } else {
      const url = parseExternalHttpsUrl(rawUrl);
      const text = escapeHtml(label);
      if (!url) {
        html += text;
      } else if (image) {
        html += `<img src="${escapeHtml(url.href)}" alt="${text}" data-release-img class="mr-4 mt-4 inline-block h-48 w-auto cursor-zoom-in rounded-xl border border-white/10 object-cover hover:brightness-90" loading="lazy" decoding="async" />`;
      } else {
        html += `<a href="${escapeHtml(url.href)}" target="_blank" rel="noopener" class="text-white underline decoration-white/30 underline-offset-4 hover:decoration-white">${text}</a>`;
      }
    }
  }
  return html + escapeHtml(value.slice(offset));
}

function renderReleaseBody(markdown?: string): string {
  const trimmedMarkdown = markdown?.replace(/<!--[\s\S]*?-->/g, "").trim();
  if (!trimmedMarkdown) {
    return `
      <p class="text-gray-500 leading-relaxed">
        No release notes were attached to this release.
      </p>`;
  }

  const lines = trimmedMarkdown.split(/\r?\n/);
  const blocks: string[] = [];
  let paragraphLines: string[] = [];
  let listItems: string[] = [];
  let galleryImages: ReleaseBodyImage[] = [];

  const flushParagraph = () => {
    if (paragraphLines.length === 0) return;

    blocks.push(`
      <p class="text-gray-300 leading-relaxed">
        ${formatInlineMarkdown(paragraphLines.join(" "))}
      </p>`);
    paragraphLines = [];
  };

  const flushGallery = () => {
    if (galleryImages.length === 0) return;

    blocks.push(renderReleaseImageGallery(galleryImages));
    galleryImages = [];
  };

  const flushList = () => {
    if (listItems.length === 0) return;

    blocks.push(`
      <ul class="list-disc space-y-2 pl-5 text-gray-300 leading-relaxed">
        ${listItems.join("")}
      </ul>`);
    listItems = [];
  };

  lines.forEach((rawLine) => {
    const line = rawLine.trim();

    if (!line) {
      flushParagraph();
      flushList();
      flushGallery();
      return;
    }

    const htmlImages = extractHtmlImagesFromLine(line);
    if (htmlImages) {
      flushParagraph();
      flushList();
      if (htmlImages.remainingText) {
        flushGallery();
        blocks.push(`
          <p class="text-gray-300 leading-relaxed">
            ${formatInlineMarkdown(htmlImages.remainingText)}
          </p>`);
      }
      galleryImages.push(...htmlImages.images);
      return;
    }

    const markdownImages = extractMarkdownImagesFromLine(line);
    if (markdownImages) {
      flushParagraph();
      flushList();
      if (markdownImages.remainingText) {
        flushGallery();
        blocks.push(`
          <p class="text-gray-300 leading-relaxed">
            ${formatInlineMarkdown(markdownImages.remainingText)}
          </p>`);
      }
      galleryImages.push(...markdownImages.images);
      return;
    }

    const standaloneImageUrls = extractStandaloneImageUrlsFromLine(line);
    if (standaloneImageUrls) {
      flushParagraph();
      flushList();
      galleryImages.push(...standaloneImageUrls);
      return;
    }

    flushGallery();

    const headingMatch = line.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      flushParagraph();
      flushList();

      const headingClasses =
        headingMatch[1].length === 1
          ? "text-2xl"
          : headingMatch[1].length === 2
            ? "text-xl"
            : "text-lg";

      blocks.push(`
        <h4 class="${headingClasses} font-semibold tracking-tight text-white">
          ${formatInlineMarkdown(headingMatch[2])}
        </h4>`);
      return;
    }

    const listItemMatch = line.match(/^[-*]\s+(.+)$/) ?? line.match(/^\d+\.\s+(.+)$/);
    if (listItemMatch) {
      flushParagraph();
      listItems.push(`<li>${formatInlineMarkdown(listItemMatch[1])}</li>`);
      return;
    }

    paragraphLines.push(line);
  });

  flushParagraph();
  flushList();
  flushGallery();

  return `<div class="space-y-4">${blocks.join("")}</div>`;
}

function renderReleaseNotesList(releases: GitHubRelease[]): void {
  const list = document.getElementById("release-notes-list");
  if (!list) return;

  const sortedReleases = [...releases].sort(
    (left, right) =>
      getReleasePublishedTimestamp(right) - getReleasePublishedTimestamp(left),
  );

  list.innerHTML = sortedReleases
    .map((release, index) => {
      const publishedTimestamp = getReleasePublishedTimestamp(release);
      const publishedLabel =
        publishedTimestamp > 0
          ? fullDateFormatter.format(publishedTimestamp)
          : "Unpublished";
      const downloadTotal = getReleaseDownloadTotal(release);
      const assetTotal = getTrackedAssets(release).length;
      const releaseType = getReleaseChannelLabel(release);
      const nightlyMeta = isNightlyRelease(release)
        ? parseNightlyMetadata(release)
        : null;
      const tagDisplay = nightlyMeta?.version
        ? `${release.tag_name} · ${nightlyMeta.version}`
        : release.tag_name;
      const releaseHtmlUrl =
        release.html_url && isGitHubUrl(release.html_url)
          ? release.html_url
          : getReleasePageUrl(release.tag_name);
      const apkAsset = isNightlyRelease(release)
        ? getNightlyApkAsset(release)
        : getRegularApkAsset(release);
      const hasDirectApk = Boolean(
        apkAsset?.browser_download_url && isGitHubUrl(apkAsset.browser_download_url),
      );
      const primaryUrl = getReleaseDownloadUrl(release);
      const primaryLabel = hasDirectApk
        ? isNightlyRelease(release)
          ? "Download arm64 APK"
          : "Download APK"
        : "Open release on GitHub";
      const primaryAttrs = hasDirectApk ? "" : ' target="_blank" rel="noopener"';
      const notesPanelId = `release-notes-panel-${index}`;

      return `
        <article class="rounded-2xl border border-white/10 bg-[#151515] p-5 sm:p-6 md:p-8">
          <div class="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
            <div class="min-w-0 max-w-3xl">
              <p class="text-xs text-gray-400">
                <span class="font-medium text-gray-200">${releaseType}</span> · ${escapeHtml(publishedLabel)}
              </p>
              <h3 class="mt-2 text-xl font-semibold tracking-tight text-white text-balance md:text-2xl">
                ${escapeHtml(getReleaseTitle(release))}
              </h3>
              <p class="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs text-gray-500 tabular-nums">
                <span class="text-gray-300">${escapeHtml(tagDisplay)}</span>
                <span aria-hidden="true">·</span>
                <span>${downloadCountLabel(downloadTotal)}</span>
                <span aria-hidden="true">·</span>
                <span>${assetTotal} ${assetTotal === 1 ? "APK" : "APKs"}</span>
              </p>
            </div>

            <div class="flex flex-col gap-2.5 sm:flex-row lg:shrink-0">
              <a
                href="${escapeHtml(primaryUrl)}"
                ${primaryAttrs}
                class="inline-flex items-center justify-center rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-black transition-colors hover:bg-gray-200"
              >
                ${primaryLabel}
              </a>
              ${
                hasDirectApk
                  ? `<a
                href="${escapeHtml(releaseHtmlUrl)}"
                target="_blank"
                rel="noopener"
                class="inline-flex items-center justify-center rounded-xl border border-white/15 px-4 py-2.5 text-xs font-medium text-gray-200 transition-colors hover:bg-white/5"
              >
                View on GitHub
              </a>`
                  : ""
              }
            </div>
          </div>

          <details class="group mt-5 border-t border-white/10 pt-4">
            <summary
              aria-controls="${notesPanelId}"
              class="flex cursor-pointer list-none items-center justify-between text-sm font-medium text-gray-300 select-none transition-colors hover:text-white [&::-webkit-details-marker]:hidden"
            >
              <span>Release notes</span>
              <svg class="text-gray-400 transition-transform duration-200 group-open:rotate-180" fill="none" height="16" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" viewBox="0 0 24 24" width="16" aria-hidden="true"><path d="M6 9l6 6 6-6"></path></svg>
            </summary>
            <div id="${notesPanelId}" class="mt-5">
              ${renderReleaseBody(release.body)}
            </div>
          </details>
        </article>`;
    })
    .join("");
}

function downloadCountLabel(count: number): string {
  return `${formatCount(count)} ${count === 1 ? "APK download" : "APK downloads"}`;
}

function updateReleasePeriodButtons(period: ChartPeriod): void {
  const periodButtons = document.querySelectorAll<HTMLButtonElement>(
    "[data-release-period]",
  );

  periodButtons.forEach((button) => {
    const isActive = button.dataset.releasePeriod === period;
    button.setAttribute("aria-pressed", String(isActive));
  });
}

function renderReleaseNotesAnalytics(
  releases: GitHubRelease[],
  period: ChartPeriod,
  contributorCount?: number,
  contributorStats?: GitHubContributorStats[] | null,
): void {
  activeReleasePeriod = period;

  const releasesInPeriod = getReleasesInPeriod(releases, period);
  const releaseDownloadsInPeriod = releasesInPeriod.reduce((sum, release) => {
    return sum + getReleaseDownloadTotal(release);
  }, 0);
  const releaseTimeline = buildGitHubDownloadTimeline(releases, period);
  const contributorTimeline =
    contributorStats && contributorStats.length > 0
      ? buildContributorTimeline(contributorStats, period)
      : [];
  const contributorChartPoints =
    contributorTimeline.length > 0
      ? contributorTimeline
      : typeof contributorCount === "number"
        ? [
            {
              detail: `Current total contributors: ${formatCount(contributorCount)}`,
              shortLabel: "Now",
              value: contributorCount,
            },
          ]
        : [];
  const contributorTimelineTotal = getTimelineFinalValue(contributorChartPoints);
  const contributorResolution = getBucketResolution(period);

  renderGitHubDownloadCount(releases);
  renderContributorCount(
    typeof contributorCount === "number"
      ? contributorCount
      : contributorTimeline.length > 0
        ? contributorTimelineTotal
        : undefined,
  );

  setTextContent("release-period-downloads", formatCount(releaseDownloadsInPeriod));
  setTextContent(
    "release-period-downloads-label",
    `Downloads from releases published across ${getPeriodRangeLabel(period)}.`,
  );
  setTextContent("release-period-release-count", formatCount(releasesInPeriod.length));
  setTextContent(
    "release-period-release-count-label",
    period === "all"
      ? "Published releases currently included in the feed."
      : `Published releases inside ${getPeriodRangeLabel(period)}.`,
  );

  setTextContent(
    "release-downloads-caption",
    releaseTimeline.length > 0
      ? `${formatCount(releaseDownloadsInPeriod)} downloads across ${formatCount(
          releasesInPeriod.length,
        )} release dates in ${getPeriodRangeLabel(period)}.`
      : `No published releases fall inside ${getPeriodRangeLabel(period)}.`,
  );

  setTextContent(
    "contributors-caption",
    contributorTimeline.length > 0
      ? `${formatCount(
          contributorTimelineTotal,
        )} cumulative contributors grouped by ${contributorResolution} in ${getPeriodRangeLabel(period)}.`
      : typeof contributorCount === "number"
        ? "Showing the current repository total because detailed contributor history is unavailable right now."
        : "Contributor history could not be loaded from GitHub.",
  );

  renderTimelineChart("release-downloads-chart", releaseTimeline, {
    accentColor: "#F8FAFC",
    emptyLabel: `No GitHub release download data is available for ${getPeriodRangeLabel(period)}.`,
    unitLabel: "downloads",
  });
  setTextContent(
    "release-downloads-total",
    `${formatCount(releaseDownloadsInPeriod)} downloads`,
  );
  setTextContent("release-downloads-range", getTimelineRangeLabel(releaseTimeline));

  renderTimelineChart("contributors-chart", contributorChartPoints, {
    accentColor: "#E5E5E5",
    chartType: "line",
    emptyLabel: "Contributor history could not be loaded from GitHub.",
    unitLabel: "contributors",
  });
  setTextContent(
    "contributors-total",
    contributorChartPoints.length > 0
      ? `${formatCount(contributorTimelineTotal)} contributors`
      : "--",
  );
  setTextContent(
    "contributors-range",
    contributorTimeline.length > 0
      ? getTimelineRangeLabel(contributorTimeline)
      : contributorChartPoints.length > 0
        ? "Current total"
        : "No data",
  );

  updateReleasePeriodButtons(period);
}

async function refreshReleaseNotesAnalyticsIfVisible(): Promise<void> {
  if (!document.getElementById("release-notes-view")) return;

  try {
    const [releases, contributors, contributorStats] = await Promise.all([
      fetchPublishedReleases(),
      fetchContributorList().catch(() => null),
      fetchContributorStats().catch(() => null),
    ]);
    renderReleaseNotesAnalytics(
      releases,
      activeReleasePeriod,
      contributors?.length,
      contributorStats,
    );
  } catch {
    // Leave the existing UI intact if release history cannot be refreshed.
  }
}

function ensureReleaseNotesResizeListener(): void {
  if (releaseNotesResizeListenerBound) return;

  window.addEventListener(
    "resize",
    () => {
      window.clearTimeout(releaseNotesResizeTimer);
      releaseNotesResizeTimer = window.setTimeout(() => {
        void refreshReleaseNotesAnalyticsIfVisible();
      }, 120);
    },
    { passive: true },
  );

  releaseNotesResizeListenerBound = true;
}

async function fetchPublishedReleasesForRepo(
  owner: string,
  repo: string,
): Promise<GitHubRelease[]> {
  const cacheKey = getReleaseCacheKey(owner, repo);
  const cachedPromise = releaseCachePromises.get(cacheKey);
  if (cachedPromise) {
    return cachedPromise;
  }

  const requestPromise = (async () => {
    const cached = readApiCache<GitHubRelease[]>(cacheKey);
    if (cached) return cached;

    const releases: GitHubRelease[] = [];

    for (let page = 1; page <= MAX_RELEASE_PAGES; page += 1) {
      const res = await githubApiFetch(
        `/repos/${owner}/${repo}/releases`,
        `per_page=${RELEASES_PER_PAGE}&page=${page}`,
      );
      if (!res.ok) {
        throw new Error(`GitHub releases request failed with status ${res.status}`);
      }

      const pageReleases: unknown = await res.json();
      if (!Array.isArray(pageReleases) || pageReleases.length === 0) break;

      releases.push(...(pageReleases as GitHubRelease[]));
      if (pageReleases.length < RELEASES_PER_PAGE) break;
    }

    const sorted = releases
      .filter((release) => !release.draft)
      .sort(
        (left, right) =>
          getReleasePublishedTimestamp(right) - getReleasePublishedTimestamp(left),
      );

    writeApiCache(cacheKey, sorted);
    return sorted;
  })().catch((error) => {
    releaseCachePromises.delete(cacheKey);
    throw error;
  });

  releaseCachePromises.set(cacheKey, requestPromise);
  return requestPromise;
}

async function fetchPublishedReleases(): Promise<GitHubRelease[]> {
  return fetchPublishedReleasesForRepo(REPO_OWNER, REPO_NAME);
}

async function fetchRepositoryInfo(): Promise<GitHubRepositoryInfo> {
  if (!repositoryInfoCachePromise) {
    repositoryInfoCachePromise = (async () => {
      const cached = readApiCache<GitHubRepositoryInfo>("flick-api-repo");
      if (cached) return cached;

      const res = await githubApiFetch(`/repos/${REPO_OWNER}/${REPO_NAME}`);
      if (!res.ok) {
        throw new Error(`GitHub repository request failed with status ${res.status}`);
      }

      const repositoryInfo: unknown = await res.json();
      const info = repositoryInfo as GitHubRepositoryInfo;
      writeApiCache("flick-api-repo", info);
      return info;
    })();
  }

  try {
    return await repositoryInfoCachePromise;
  } catch (error) {
    repositoryInfoCachePromise = null;
    throw error;
  }
}

const utcDateTimeFormatter = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "UTC",
});

interface NightlyMetadata {
  version: string | null;
  commit: string | null;
  builtRaw: string | null;
  builtLabel: string | null;
  sha256: string | null;
}

function parseNightlyMetadata(release: GitHubRelease): NightlyMetadata {
  const body = release.body ?? "";
  const match = (pattern: RegExp): string | null => {
    const found = body.match(pattern);
    return found?.[1]?.trim() ?? null;
  };

  const version =
    match(/<!--\s*flick-canary-version:\s*([^\s>]+)\s*-->/i) ??
    match(/^-\s+Version:\s*`?([^`\n]+?)`?\s*$/m);
  const commit =
    match(/<!--\s*flick-canary-commit:\s*([0-9a-fA-F]{7,40})\s*-->/i) ??
    match(/^-\s+Commit:\s*`?([0-9a-fA-F]{7,40})`?\s*$/m);
  const sha256 =
    match(/^-\s+SHA-256:\s*`?([0-9a-fA-F]{64})`?\s*$/m)?.toLowerCase() ?? null;
  const builtRaw = match(/^-\s+Built:\s*([^\n]+?)\s*$/m);
  const builtTimestamp = builtRaw ? Date.parse(builtRaw) : Number.NaN;
  const builtLabel = Number.isFinite(builtTimestamp)
    ? utcDateTimeFormatter.format(builtTimestamp)
    : null;

  return { version, commit, builtRaw, builtLabel, sha256 };
}

function setLinkText(id: string, label: string): void {
  const el = document.getElementById(id);
  if (!el) return;
  const labelEl = el.querySelector<HTMLElement>("[data-btn-label]") ?? el;
  labelEl.textContent = label;
}

function bindCopyChecksumButton(sha256: string | null): void {
  const button = document.getElementById("nightly-copy-sha") as HTMLButtonElement | null;
  if (!button) return;

  button.disabled = !sha256;
  button.onclick = null;
  if (!sha256) return;

  button.onclick = async () => {
    try {
      await navigator.clipboard.writeText(sha256);
      button.textContent = "Copied";
    } catch {
      const code = document.getElementById("nightly-sha256");
      const selection = window.getSelection();
      if (code && selection) {
        const range = document.createRange();
        range.selectNodeContents(code);
        selection.removeAllRanges();
        selection.addRange(range);
      }
      button.textContent = "Selected";
    }
    window.setTimeout(() => {
      button.textContent = "Copy checksum";
    }, 2000);
  };
}

function renderAlternateApkLinks(
  release: GitHubRelease | null,
  primary: GitHubReleaseAsset | null,
): void {
  const container = document.getElementById("flick-card-alternate-downloads");
  if (!container) return;

  if (!release) {
    container.textContent = "";
    return;
  }

  const others = getReleaseApkAssets(release).filter((asset) => asset !== primary);
  if (others.length === 0) {
    container.textContent = "";
    return;
  }

  container.innerHTML = `Also attached to this release: ${others
    .filter((asset) => isGitHubUrl(asset.browser_download_url))
    .map((asset) => {
      const label = /universal/i.test(asset.name)
        ? "universal APK"
        : /arm64/i.test(asset.name)
          ? "arm64-v8a APK"
          : asset.name;
      return `<a href="${escapeHtml(asset.browser_download_url)}" class="text-gray-200 underline decoration-white/30 underline-offset-4 hover:text-white">${escapeHtml(label)}</a> (${formatReleaseAssetSize(asset.size)})`;
    })
    .join(" · ")}`;
}

function renderNightlyDownloadState(releases: GitHubRelease[] | null): void {
  const nightly = releases ? getNightlyRelease(releases) : null;
  const releasePageUrl =
    nightly?.html_url && isGitHubUrl(nightly.html_url)
      ? nightly.html_url
      : getReleasePageUrl(NIGHTLY_TAG);

  const releaseLink = document.getElementById("nightly-release-link");
  if (releaseLink) releaseLink.setAttribute("href", releasePageUrl);

  const shaLink = document.getElementById("nightly-sha-link");
  const shaSumsAsset = nightly?.assets?.find((asset) => asset.name === "SHA256SUMS");
  const shaSumsUrl =
    shaSumsAsset && isGitHubUrl(shaSumsAsset.browser_download_url)
      ? shaSumsAsset.browser_download_url
      : releasePageUrl;
  if (shaLink) shaLink.setAttribute("href", shaSumsUrl);

  if (!nightly) {
    setTextContent("nightly-version-tag", "Build metadata unavailable");
    setTextContent("nightly-size-tag", "arm64-v8a");
    setTextContent(
      "nightly-sha256",
      "Download SHA256SUMS from the release page to verify the APK.",
    );
    bindCopyChecksumButton(null);
    bindDownloadButton("nightly-download-btn", NIGHTLY_DIRECT_APK_FALLBACK_URL);
    void renderDownloadQrCode(
      "nightly-qr-code",
      NIGHTLY_DIRECT_APK_FALLBACK_URL,
      "Scan to download the latest Flick Nightly arm64 APK",
    );
    setTextContent(
      "nightly-status",
      "Could not load build details from GitHub. The download button uses the fixed canary APK URL on GitHub.",
    );
    return;
  }

  const metadata = parseNightlyMetadata(nightly);
  const apkAsset = getNightlyApkAsset(nightly);
  const downloadUrl =
    apkAsset?.browser_download_url && isGitHubUrl(apkAsset.browser_download_url)
      ? apkAsset.browser_download_url
      : NIGHTLY_DIRECT_APK_FALLBACK_URL;

  setTextContent("nightly-version-tag", metadata.version ?? nightly.tag_name);
  setTextContent(
    "nightly-size-tag",
    `${formatReleaseAssetSize(apkAsset?.size)} · arm64-v8a`,
  );
  setTextContent(
    "nightly-commit",
    metadata.commit ? metadata.commit.slice(0, 12) : "See commit link on GitHub",
  );
  const commitEl = document.getElementById("nightly-commit");
  if (commitEl && metadata.commit) commitEl.setAttribute("title", metadata.commit);

  setTextContent("nightly-built", metadata.builtLabel ?? (metadata.builtRaw || "—"));
  setTextContent(
    "nightly-sha256",
    metadata.sha256 ?? "Not found in release notes; verify with the SHA256SUMS file.",
  );
  bindCopyChecksumButton(metadata.sha256);

  if (apkAsset) {
    setLinkText("nightly-download-btn", "Download Nightly APK (arm64)");
  } else {
    setLinkText("nightly-download-btn", "Open Nightly release on GitHub");
  }
  bindDownloadButton("nightly-download-btn", downloadUrl);
  void renderDownloadQrCode(
    "nightly-qr-code",
    downloadUrl,
    `Scan to download Flick Nightly ${metadata.version ?? nightly.tag_name}`,
  );

  const publishedTs = getReleasePublishedTimestamp(nightly);
  const publishedLabel = publishedTs > 0 ? fullDateFormatter.format(publishedTs) : null;
  setTextContent(
    "nightly-status",
    [
      publishedLabel ? `Published ${publishedLabel}` : null,
      `${downloadCountLabel(getReleaseDownloadTotal(nightly))} so far`,
      "Rolling tag: canary",
    ]
      .filter(Boolean)
      .join(" · "),
  );
}

export async function fetchLatestRelease() {
  renderContributorCount();
  renderRepositoryStars();

  const renderFlickDownloadState = (
    versionLabel: string,
    downloadUrl: string,
    sizeLabel: string,
    buttonLabel: string,
  ): void => {
    setTextContent("version-tag", versionLabel);
    setTextContent("flick-card-version-tag", versionLabel);
    setTextContent("flick-card-size-tag", sizeLabel);
    setLinkText("download-btn", "Download Flick");
    setLinkText("flick-card-download-btn", buttonLabel);
    bindDownloadButton("download-btn", downloadUrl);
    bindDownloadButton("flick-card-download-btn", downloadUrl);
    void renderDownloadQrCode(
      "flick-qr-code",
      downloadUrl,
      `Scan to open Flick download: ${versionLabel}`,
    );
  };

  bindDownloadButton("playstore-download-btn", PLAY_STORE_URL);
  void renderDownloadQrCode(
    "playstore-qr-code",
    PLAY_STORE_URL,
    "Scan to open Flick on the Play Store",
  );

  renderFlickDownloadState(
    "Latest GitHub release",
    LATEST_RELEASE_URL,
    "",
    "Download from GitHub",
  );
  renderDownloadQrCode(
    "nightly-qr-code",
    NIGHTLY_DIRECT_APK_FALLBACK_URL,
    "Scan to download the latest Flick Nightly arm64 APK",
  );

  try {
    const [releases, repositoryInfo] = await Promise.all([
      fetchPublishedReleases().catch(() => null),
      fetchRepositoryInfo().catch(() => null),
    ]);

    renderRepositoryStars(repositoryInfo?.stargazers_count);

    const latestRelease = releases ? getPreferredRelease(releases) : null;
    if (releases) {
      renderGitHubDownloadCount(releases);
    }

    if (latestRelease) {
      const asset = getRegularApkAsset(latestRelease);
      const hasDirectApk = Boolean(
        asset?.browser_download_url && isGitHubUrl(asset.browser_download_url),
      );
      renderFlickDownloadState(
        latestRelease.tag_name,
        getReleaseDownloadUrl(latestRelease),
        asset ? formatReleaseAssetSize(asset.size) : "APK asset not attached",
        hasDirectApk ? "Download APK" : "Open release on GitHub",
      );
      renderAlternateApkLinks(latestRelease, asset);
    } else {
      renderAlternateApkLinks(null, null);
      setTextContent("flick-card-version-tag", "Release list unavailable");
      setTextContent("flick-card-size-tag", "Open GitHub releases for the latest file");
      setLinkText("flick-card-download-btn", "Open GitHub releases");
    }

    renderNightlyDownloadState(releases);
  } catch {
    renderNightlyDownloadState(null);
  }
}

export async function initReleaseNotesPage() {
  renderContributorCount();
  renderRepositoryStars();
  updateReleasePeriodButtons(activeReleasePeriod);
  ensureReleaseNotesResizeListener();

  try {
    const [releases, repositoryInfo, contributors, contributorStats] = await Promise.all([
      fetchPublishedReleases(),
      fetchRepositoryInfo().catch(() => null),
      fetchContributorList().catch(() => null),
      fetchContributorStats().catch(() => null),
    ]);

    renderContributorCount(contributors?.length);

    // Defer chart rendering so container dimensions are fully resolved after layout.
    requestAnimationFrame(() => {
      renderReleaseNotesAnalytics(
        releases,
        activeReleasePeriod,
        contributors?.length,
        contributorStats,
      );
    });

    renderRepositoryStars(repositoryInfo?.stargazers_count);
    renderReleaseNotesList(releases);

    const periodButtons = document.querySelectorAll<HTMLButtonElement>(
      "[data-release-period]",
    );
    periodButtons.forEach((button) => {
      button.onclick = () => {
        const nextPeriod = button.dataset.releasePeriod as ChartPeriod | undefined;
        if (!nextPeriod) return;
        renderReleaseNotesAnalytics(
          releases,
          nextPeriod,
          contributors?.length,
          contributorStats,
        );
      };
    });
  } catch {
    renderTimelineEmptyState(
      "release-downloads-chart",
      "Release history could not be loaded from GitHub.",
    );
    renderTimelineEmptyState(
      "contributors-chart",
      "Contributor history could not be loaded from GitHub.",
    );
    setTextContent("contributors-caption", "Contributor history is unavailable.");
    setTextContent("contributors-total", "--");
    setTextContent("contributors-range", "No data");
    setInnerHtml(
      "release-notes-list",
      `
        <div class="rounded-2xl border border-white/10 bg-[#151515] p-6 text-sm text-gray-400">
          GitHub release notes could not be loaded right now.
        </div>`,
    );
  }
}

async function fetchContributorList(): Promise<GitHubContributor[]> {
  if (!contributorCachePromise) {
    contributorCachePromise = (async () => {
      const cached = readApiCache<GitHubContributor[]>(CONTRIBUTOR_CACHE_KEY);
      if (cached) return cached;

      const contributors: GitHubContributor[] = [];

      for (let page = 1; page <= MAX_CONTRIBUTOR_PAGES; page += 1) {
        const res = await githubApiFetch(
          `/repos/${REPO_OWNER}/${REPO_NAME}/contributors`,
          `per_page=${CONTRIBUTOR_PAGE_SIZE}&page=${page}`,
        );
        if (!res.ok) {
          throw new Error(`GitHub contributors request failed with status ${res.status}`);
        }

        const data = await res.json();
        if (!Array.isArray(data)) {
          throw new Error("GitHub contributors response was not an array");
        }

        const pageContributors = data as GitHubContributor[];
        contributors.push(...pageContributors);

        if (pageContributors.length < CONTRIBUTOR_PAGE_SIZE) break;
      }

      contributors.sort(
        (a, b) => b.contributions - a.contributions || a.login.localeCompare(b.login),
      );
      writeApiCache(CONTRIBUTOR_CACHE_KEY, contributors);
      return contributors;
    })().catch((error) => {
      contributorCachePromise = null;
      throw error;
    });
  }

  return contributorCachePromise;
}

async function fetchContributorStats(): Promise<GitHubContributorStats[]> {
  if (!contributorStatsCachePromise) {
    contributorStatsCachePromise = (async () => {
      const cached = readApiCache<GitHubContributorStats[]>(
        "flick-api-contributor-stats",
      );
      if (cached) return cached;

      for (let attempt = 0; attempt < 3; attempt += 1) {
        const res = await githubApiFetch(
          `/repos/${REPO_OWNER}/${REPO_NAME}/stats/contributors`,
        );

        if (res.status === 202) {
          await delay(CONTRIBUTOR_STATS_RETRY_MS * (attempt + 1));
          continue;
        }

        if (!res.ok) {
          throw new Error(
            `GitHub contributor stats request failed with status ${res.status}`,
          );
        }

        const data = await res.json();
        if (!Array.isArray(data)) {
          throw new Error("GitHub contributor stats response was not an array");
        }

        const contributorStats = data as GitHubContributorStats[];
        writeApiCache("flick-api-contributor-stats", contributorStats);
        return contributorStats;
      }

      throw new Error("GitHub contributor stats are still being generated");
    })().catch((error) => {
      contributorStatsCachePromise = null;
      throw error;
    });
  }

  return contributorStatsCachePromise;
}

function getContributorCollageDensity(count: number): ContributorCollageDensity {
  if (count <= 10) return "xl";
  if (count <= 25) return "lg";
  if (count <= 50) return "md";
  if (count <= 100) return "sm";
  return "xs";
}

function contributorAvatarUrl(rawAvatarUrl: string, size: number): string {
  if (!isGitHubUrl(rawAvatarUrl)) return "";
  const avatarUrl = parseExternalHttpsUrl(rawAvatarUrl);
  if (!avatarUrl) return "";
  avatarUrl.searchParams.set("s", String(size));
  return avatarUrl.toString();
}

function renderContributorAvatar(
  contributor: GitHubContributor,
  density: ContributorCollageDensity,
): string {
  const { mobile, desktop } = CONTRIBUTOR_COLLAGE_SIZES[density];
  const pixelSizes = Array.from(new Set([mobile, desktop, mobile * 2, desktop * 2])).sort(
    (a, b) => a - b,
  );
  const sources = pixelSizes.flatMap((size) => {
    const url = contributorAvatarUrl(contributor.avatar_url, size);
    return url ? [{ size, url }] : [];
  });

  if (sources.length === 0) {
    return `<span class="contributors-collage__avatar contributors-collage__avatar--fallback" aria-hidden="true"></span>`;
  }

  const largestSource = sources[sources.length - 1];
  const srcset = sources.map(({ size, url }) => `${escapeHtml(url)} ${size}w`).join(", ");

  return `<img
    src="${escapeHtml(largestSource.url)}"
    srcset="${srcset}"
    sizes="(min-width: 640px) ${desktop}px, ${mobile}px"
    alt=""
    width="${desktop}"
    height="${desktop}"
    loading="lazy"
    decoding="async"
    class="contributors-collage__avatar"
  />`;
}

export async function fetchContributors() {
  const grid = document.getElementById("contributors-grid");

  try {
    const contributors = await fetchContributorList();

    renderContributorCount(contributors.length);

    if (!grid) return;
    grid.setAttribute("aria-busy", "false");

    if (contributors.length === 0) {
      grid.removeAttribute("data-density");
      grid.innerHTML = `<p class="contributors-collage__status">No contributors listed yet.</p>`;
      return;
    }

    const density = getContributorCollageDensity(contributors.length);
    grid.dataset.density = density;
    grid.innerHTML = contributors
      .map((contributor: GitHubContributor) => {
        const safeLogin = escapeHtml(contributor.login);
        const safeHtmlUrl = isGitHubUrl(contributor.html_url)
          ? escapeHtml(contributor.html_url)
          : `https://github.com/${REPO_OWNER}/${REPO_NAME}`;
        const contributionsLabel = `${formatCount(contributor.contributions)} ${
          contributor.contributions === 1 ? "contribution" : "contributions"
        }`;

        return `<a
          href="${safeHtmlUrl}"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="${safeLogin}, ${contributionsLabel} on GitHub"
          class="contributors-collage__item"
        >${renderContributorAvatar(contributor, density)}</a>`;
      })
      .join("");
  } catch {
    if (!grid) return;
    grid.setAttribute("aria-busy", "false");
    grid.removeAttribute("data-density");
    grid.innerHTML = `<p class="contributors-collage__status">Contributor list could not be loaded. <a href="https://github.com/${REPO_OWNER}/${REPO_NAME}/graphs/contributors" target="_blank" rel="noopener" class="text-gray-200 underline decoration-white/30 underline-offset-4 hover:text-white">View contributors on GitHub</a></p>`;
  }
}

export async function fetchLatestCommit() {
  try {
    let shortSha = readApiCache<string>("flick-api-commit");

    if (!shortSha) {
      const res = await githubApiFetch(
        `/repos/${REPO_OWNER}/${REPO_NAME}/commits`,
        `per_page=1`,
      );
      if (!res.ok) return;
      const commits = await res.json();
      if (!Array.isArray(commits) || commits.length === 0) return;

      shortSha = commits[0].sha.substring(0, 7);
      writeApiCache("flick-api-commit", shortSha);
    }

    const navVersionTags = document.querySelectorAll(
      "#nav-version-tag, #mobile-nav-version-tag",
    );
    navVersionTags.forEach((tag) => {
      tag.textContent = shortSha;
    });
  } catch {
    // Silently fail — keep the placeholder
  }
}
