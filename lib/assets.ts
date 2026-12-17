export const PLATE =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261216_073007_fd088ed5-20f7-442a-bb2f-c7918a9896ce.png";

export const ATHLETES =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261216_073050_dd53c3b9-fb22-4501-baad-2df28fde9e1d.png";

export const FILM =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261216_075950_92b83b6a-b2f5-4cc9-8670-b633e9ff612d.mp4";

/** Higgsfield image proxy */
export const img = (url: string, w: number) =>
  `https://images.higgs.ai/?default=1&output=webp&url=${encodeURIComponent(
    url,
  )}&w=${w}&q=85`;

export const PLATE_URL = img(PLATE, 1920);
export const ATH_URL = img(ATHLETES, 900);
