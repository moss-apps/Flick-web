// Mirrors the Android app's USB DAC compatibility reports. Source of truth:
// lib/features/settings/screens/usb_dac_compatibility_screen.dart in moss-apps/Flick.
// Keep entries alphabetical by model.
export interface UsbDacReport {
  model: string;
  setup?: string;
}

export const USB_DAC_REPORTS: readonly UsbDacReport[] = [
  { model: "FiiO E10K-TC" },
  { model: "FiiO JadeAudio JA11" },
  { model: "Fosi Audio DS2 2024" },
  { model: "iBasso DC04U" },
  { model: "iFi hip-dac 3" },
  { model: "JCALLY JM45" },
  { model: "JCALLY JM6" },
  { model: "JCALLY JM7" },
  {
    model: "KT-Micro KT-384/32 HI-FI",
    setup: "Reported on Redmi 12C · Android 14",
  },
  {
    model: "MoKo KM-HIFI-384KHZ",
    setup: "CX31993 DAC + MAX97220 amp",
  },
  {
    model: "MOONDROP Dawn Pro",
    setup: "Stereo DoP (DSD64) on Nothing Phone (1)",
  },
  { model: "MOONDROP Dawn Pro 2" },
  { model: "MOONDROP ECHO-A" },
  { model: "SMSL SU-1" },
  {
    model: "TRN Black Pearl",
    setup: "Reported on Samsung Galaxy A52s · Huawei P40 Pro",
  },
  {
    model: "UGREEN CM720",
    setup: "Reported on Honor 70 · Android 14",
  },
  {
    model: "UGREEN CM721",
    setup: "Reported on OnePlus 15 · Android 17",
  },
  { model: "Yunji CS43198PRO" },
];
