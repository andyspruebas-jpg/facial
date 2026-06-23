function normalizeProxyUrl(rawUrl) {
  const decodedUrl = decodeURIComponent(rawUrl).trim()
  const normalizedUrl = decodedUrl.startsWith('//') ? `https:${decodedUrl}` : decodedUrl
  const parsedUrl = new URL(normalizedUrl)
  return parsedUrl;
}
try {
  console.log(normalizeProxyUrl("images/8809981334928.jpg"));
} catch(e) {
  console.log("ERROR:", e.message);
}
