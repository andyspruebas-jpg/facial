package bo.ati.mediciones;

import android.app.Activity;
import android.net.http.SslError;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsetsController;
import android.webkit.SslErrorHandler;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

public class MainActivity extends Activity {
    private WebView webView;
    private static final String[] APP_URLS = new String[]{
        "https://dermo.ati.com.bo/mediciones/",
        "https://dermo.ati.com.bo/",
        "http://208.87.133.212/mediciones/",
        "http://208.87.133.212/"
    };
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

        // Full screen (Android 11+ API)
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
        settings.setDatabaseEnabled(true);
        settings.setLoadWithOverviewMode(true);
        settings.setUseWideViewPort(true);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);
        settings.setSupportZoom(false);
        settings.setTextZoom(100);
        // Serve from cache first — reduces network round-trips and jank on reload
        settings.setCacheMode(WebSettings.LOAD_CACHE_ELSE_NETWORK);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_ALWAYS_ALLOW);
        settings.setAllowFileAccess(true);
        settings.setAllowContentAccess(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setGeolocationEnabled(false);

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                view.loadUrl(request.getUrl().toString());
                return true;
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
                if (request != null && request.isForMainFrame()
                        && errorResponse != null && errorResponse.getStatusCode() >= 400) {
                    handleMainFrameError();
                }
            }

            @Override
            public void onReceivedSslError(WebView view, SslErrorHandler handler, SslError error) {
                if (handler != null) handler.cancel();
                handleMainFrameError();
            }
        });
        webView.setWebChromeClient(new WebChromeClient());

        if (savedInstanceState != null) {
            webView.restoreState(savedInstanceState);
        } else {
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
        webView.clearHistory();
        webView.destroy();
        super.onDestroy();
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

    private void loadCurrentUrl() {
        hasFatalLoadError = false;
        webView.loadUrl(APP_URLS[currentUrlIndex]);
    }

    private void handleMainFrameError() {
        if (hasFatalLoadError) return;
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
            "<div class='box'><h2>No se pudo conectar</h2>" +
            "<p>Verifica WiFi o datos moviles y vuelve a intentar.</p>" +
            "<button onclick='location.reload()'>Reintentar</button></div></body></html>";
        webView.loadDataWithBaseURL(null, html, "text/html", "utf-8", null);
    }
}
