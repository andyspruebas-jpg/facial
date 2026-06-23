package bo.ati.aisia;

import android.Manifest;
import android.app.Activity;
import android.content.ContentValues;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.http.SslError;
import android.net.Uri;
import android.os.Bundle;
import android.os.Message;
import android.provider.MediaStore;
import android.view.View;
import android.view.WindowInsetsController;
import android.webkit.CookieManager;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.SslErrorHandler;
import android.webkit.ValueCallback;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

public class MainActivity extends Activity {
    private WebView webView;
    private static final String ASSET_URL = "file:///android_asset/index.html";
    private static final String[] APP_URLS = new String[]{
        ASSET_URL
    };
    private static final int FILE_CHOOSER_REQUEST_CODE = 1;
    private static final int CAMERA_PERMISSION_REQUEST_CODE = 2;
    private static final int CAMERA_CAPTURE_REQUEST_CODE = 3;
    private ValueCallback<Uri[]> filePathCallback;
    private Uri pendingCameraUri = null;
    private int currentUrlIndex = 0;
    private boolean hasFatalLoadError = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        webView = new WebView(this);
        webView.setLayerType(View.LAYER_TYPE_HARDWARE, null);
        webView.setOverScrollMode(View.OVER_SCROLL_NEVER);
        webView.setScrollBarStyle(View.SCROLLBARS_INSIDE_OVERLAY);
        setContentView(webView);

        WindowInsetsController insetsController = getWindow().getInsetsController();
        if (insetsController != null) {
            insetsController.hide(android.view.WindowInsets.Type.statusBars()
                | android.view.WindowInsets.Type.navigationBars());
            insetsController.setSystemBarsBehavior(
                WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        }

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setLoadWithOverviewMode(true);
        settings.setUseWideViewPort(true);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);
        settings.setCacheMode(WebSettings.LOAD_DEFAULT);
        settings.setDatabaseEnabled(true);
        settings.setTextZoom(100);
        settings.setSupportZoom(false);
        settings.setGeolocationEnabled(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_ALWAYS_ALLOW);
        settings.setAllowFileAccess(true);
        settings.setAllowContentAccess(true);
        settings.setAllowFileAccessFromFileURLs(true);
        settings.setAllowUniversalAccessFromFileURLs(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setJavaScriptCanOpenWindowsAutomatically(true);
        settings.setSupportMultipleWindows(true);

        // Habilitar cookies
        CookieManager.getInstance().setAcceptCookie(true);
        CookieManager.getInstance().setAcceptThirdPartyCookies(webView, true);
        webView.addJavascriptInterface(new PdfBridge(), "AndroidPdfBridge");

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, String url) {
                if (url == null) return false;
                if (url.startsWith("file://")) {
                    view.loadUrl(url);
                    return true;
                }
                if (handleExternalNavigation(url)) {
                    return true;
                }
                return false;
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                String url = request != null && request.getUrl() != null
                    ? request.getUrl().toString()
                    : null;
                if (url == null || url.isEmpty()) return false;
                if (url.startsWith("file://")) {
                    view.loadUrl(url);
                    return true;
                }
                if (handleExternalNavigation(url)) {
                    return true;
                }
                return false;
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                super.onReceivedError(view, request, error);

                if (request != null && request.isForMainFrame()) {
                    handleMainFrameError();
                }
            }

            @Override
            public void onReceivedHttpError(WebView view, WebResourceRequest request, WebResourceResponse errorResponse) {
                super.onReceivedHttpError(view, request, errorResponse);

                if (request != null && request.isForMainFrame() && errorResponse != null) {
                    int statusCode = errorResponse.getStatusCode();
                    if (statusCode >= 400) {
                        handleMainFrameError();
                    }
                }
            }

            @Override
            public void onReceivedSslError(WebView view, SslErrorHandler handler, SslError error) {
                if (handler != null) {
                    handler.cancel();
                }
                handleMainFrameError();
            }
        });

        webView.setWebChromeClient(new WebChromeClient() {
            // Permisos de cámara y micrófono para el WebView
            @Override
            public void onPermissionRequest(PermissionRequest request) {
                request.grant(request.getResources());
            }

            @Override
            public boolean onShowFileChooser(WebView webView,
                    ValueCallback<Uri[]> filePathCallback,
                    WebChromeClient.FileChooserParams fileChooserParams) {
                MainActivity.this.filePathCallback = filePathCallback;

                // If capture attribute is set, launch camera directly
                if (fileChooserParams.isCaptureEnabled()) {
                    try {
                        ContentValues values = new ContentValues();
                        values.put(MediaStore.Images.Media.DISPLAY_NAME, "dermo_" + System.currentTimeMillis() + ".jpg");
                        values.put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg");
                        pendingCameraUri = getContentResolver().insert(
                            MediaStore.Images.Media.EXTERNAL_CONTENT_URI, values);

                        Intent cameraIntent = new Intent(MediaStore.ACTION_IMAGE_CAPTURE);
                        cameraIntent.putExtra(MediaStore.EXTRA_OUTPUT, pendingCameraUri);
                        startActivityForResult(cameraIntent, CAMERA_CAPTURE_REQUEST_CODE);
                        return true;
                    } catch (Exception e) {
                        pendingCameraUri = null;
                        // Fall through to file chooser
                    }
                }

                Intent chooserIntent = fileChooserParams.createIntent();
                try {
                    startActivityForResult(chooserIntent, FILE_CHOOSER_REQUEST_CODE);
                } catch (Exception e) {
                    MainActivity.this.filePathCallback = null;
                    return false;
                }
                return true;
            }

            @Override
            public boolean onCreateWindow(WebView view, boolean isDialog, boolean isUserGesture, Message resultMsg) {
                WebView.HitTestResult result = view.getHitTestResult();
                String url = result != null ? result.getExtra() : null;

                if (url != null && !url.isEmpty()) {
                    if (handleExternalNavigation(url)) {
                        return false;
                    }
                    view.loadUrl(url);
                }

                return false;
            }
        });

        if (savedInstanceState != null) {
            webView.restoreState(savedInstanceState);
        } else {
            requestCameraPermissionAndLoad();
        }
    }

    private void requestCameraPermissionAndLoad() {
        if (checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) {
            loadCurrentUrl();
        } else {
            requestPermissions(new String[]{Manifest.permission.CAMERA}, CAMERA_PERMISSION_REQUEST_CODE);
        }
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == CAMERA_PERMISSION_REQUEST_CODE) {
            loadCurrentUrl();
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        webView.onResume();
        webView.resumeTimers();
    }

    @Override
    protected void onPause() {
        super.onPause();
        webView.onPause();
        webView.pauseTimers();
    }

    @Override
    protected void onDestroy() {
        webView.stopLoading();
        webView.destroy();
        super.onDestroy();
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        if (requestCode == CAMERA_CAPTURE_REQUEST_CODE) {
            if (filePathCallback != null) {
                Uri[] results = (resultCode == Activity.RESULT_OK && pendingCameraUri != null)
                    ? new Uri[]{pendingCameraUri} : null;
                filePathCallback.onReceiveValue(results);
                filePathCallback = null;
            }
            pendingCameraUri = null;
        } else if (requestCode == FILE_CHOOSER_REQUEST_CODE) {
            if (filePathCallback != null) {
                Uri[] results = null;
                if (resultCode == Activity.RESULT_OK && data != null) {
                    String dataString = data.getDataString();
                    if (dataString != null) {
                        results = new Uri[]{Uri.parse(dataString)};
                    }
                }
                filePathCallback.onReceiveValue(results);
                filePathCallback = null;
            }
        }
        super.onActivityResult(requestCode, resultCode, data);
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        webView.saveState(outState);
    }

    @Override
    public void onBackPressed() {
        if (webView.canGoBack()) {
            webView.goBack();
        } else {
            super.onBackPressed();
        }
    }

    private boolean handleExternalNavigation(String url) {
        if (url == null) return false;

        String normalized = url.trim().toLowerCase();
        boolean isPdf = normalized.contains(".pdf");
        boolean isBlob = normalized.startsWith("blob:");

        if (!isPdf && !isBlob) {
            return false;
        }

        // Abrir el PDF dentro de la app.
        if (isPdf && (normalized.startsWith("http://") || normalized.startsWith("https://"))) {
            openPdfInApp(url);
            return true;
        }

        if (isBlob) {
            Toast.makeText(this, "Espera unos segundos a que el PDF termine de publicarse.", Toast.LENGTH_LONG).show();
            return true;
        }

        return false;
    }

    private void openPdfInApp(String url) {
        Intent intent = new Intent(this, PdfViewActivity.class);
        intent.putExtra(PdfViewActivity.EXTRA_PDF_URL, url);
        startActivity(intent);
    }

    private void loadCurrentUrl() {
        hasFatalLoadError = false;
        webView.loadUrl(ASSET_URL);
    }

    private void handleMainFrameError() {
        if (hasFatalLoadError) {
            return;
        }

        hasFatalLoadError = true;

        if (currentUrlIndex < APP_URLS.length - 1) {
            currentUrlIndex++;
            loadCurrentUrl();
            return;
        }

        showConnectionErrorPage();
    }

    private void showConnectionErrorPage() {
        String html =
            "<!doctype html><html><head><meta charset='utf-8'>" +
            "<meta name='viewport' content='width=device-width, initial-scale=1'>" +
            "<style>body{font-family:Arial,sans-serif;background:#111;color:#f5f5f5;" +
            "display:flex;min-height:100vh;align-items:center;justify-content:center;margin:0;padding:20px}" +
            ".box{max-width:520px;text-align:center;background:#1d1d1d;border:1px solid #2e2e2e;" +
            "border-radius:12px;padding:24px}button{margin-top:14px;background:#c03673;color:#fff;" +
            "border:0;border-radius:8px;padding:12px 18px;font-size:16px}</style></head><body>" +
            "<div class='box'><h2>No se pudo conectar con AISIA</h2>" +
            "<p>Verifica WiFi o datos moviles y vuelve a intentar.</p>" +
            "<button onclick='location.reload()'>Reintentar</button></div></body></html>";
        webView.loadDataWithBaseURL(null, html, "text/html", "utf-8", null);
    }

    private final class PdfBridge {
        @JavascriptInterface
        public void openPdf(String url) {
            runOnUiThread(() -> {
                if (url == null || url.trim().isEmpty()) {
                    Toast.makeText(MainActivity.this, "No se encontró la URL del PDF.", Toast.LENGTH_SHORT).show();
                    return;
                }
                openPdfInApp(url);
            });
        }

        @JavascriptInterface
        public boolean isAvailable() {
            return true;
        }
    }
}
