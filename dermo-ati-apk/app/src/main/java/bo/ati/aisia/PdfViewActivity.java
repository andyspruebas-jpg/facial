package bo.ati.aisia;

import android.app.Activity;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.os.Bundle;
import android.util.DisplayMetrics;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;

import bo.ati.aisia.pdf.PdfDocumentController;

import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class PdfViewActivity extends Activity {
    public static final String EXTRA_PDF_URL = "pdf_url";

    private final ExecutorService executor = Executors.newSingleThreadExecutor();
    private final PdfDocumentController pdfController = new PdfDocumentController();

    private FrameLayout overlay;
    private ProgressBar progressBar;
    private TextView statusText;
    private Button retryButton;
    private Button previousButton;
    private Button nextButton;
    private TextView pageIndicator;
    private ImageView pageImageView;

    private Bitmap currentBitmap;
    private String pdfUrl;
    private int currentPageIndex = 0;
    private int pageCount = 0;
    private boolean isDestroyed = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        pdfUrl = getIntent().getStringExtra(EXTRA_PDF_URL);
        if (pdfUrl == null || pdfUrl.trim().isEmpty()) {
            Toast.makeText(this, "No se encontró el enlace del PDF.", Toast.LENGTH_SHORT).show();
            finish();
            return;
        }

        setContentView(buildContentView());
        loadPdf();
    }

    @Override
    protected void onDestroy() {
        isDestroyed = true;
        recycleCurrentBitmap();
        pdfController.close();
        executor.shutdownNow();
        super.onDestroy();
    }

    @Override
    public void onBackPressed() {
        finish();
    }

    private View buildContentView() {
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(Color.parseColor("#100A10"));

        LinearLayout layout = new LinearLayout(this);
        layout.setOrientation(LinearLayout.VERTICAL);
        layout.setLayoutParams(new FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT,
            ViewGroup.LayoutParams.MATCH_PARENT
        ));

        layout.addView(buildHeader());
        layout.addView(buildToolbar());
        layout.addView(buildPageScroller(), new LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT,
            0,
            1f
        ));

        overlay = buildOverlay();

        root.addView(layout);
        root.addView(overlay);
        return root;
    }

    private View buildHeader() {
        LinearLayout header = new LinearLayout(this);
        header.setOrientation(LinearLayout.HORIZONTAL);
        header.setGravity(Gravity.CENTER_VERTICAL);
        header.setPadding(dp(12), dp(12), dp(12), dp(10));
        header.setBackgroundColor(Color.parseColor("#1C1120"));

        Button backButton = new Button(this);
        backButton.setText("Volver");
        backButton.setAllCaps(false);
        backButton.setOnClickListener(v -> finish());
        header.addView(backButton, new LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.WRAP_CONTENT,
            ViewGroup.LayoutParams.WRAP_CONTENT
        ));

        LinearLayout titleBlock = new LinearLayout(this);
        titleBlock.setOrientation(LinearLayout.VERTICAL);
        titleBlock.setPadding(dp(12), 0, 0, 0);

        TextView title = new TextView(this);
        title.setText("Rutina PDF");
        title.setTextColor(Color.WHITE);
        title.setTextSize(TypedValue.COMPLEX_UNIT_SP, 18);
        title.setTypeface(title.getTypeface(), android.graphics.Typeface.BOLD);
        titleBlock.addView(title);

        TextView subtitle = new TextView(this);
        subtitle.setText("Abriendo desde la app");
        subtitle.setTextColor(Color.parseColor("#D0B8C8"));
        subtitle.setTextSize(TypedValue.COMPLEX_UNIT_SP, 11);
        titleBlock.addView(subtitle);

        header.addView(titleBlock, new LinearLayout.LayoutParams(
            0,
            ViewGroup.LayoutParams.WRAP_CONTENT,
            1f
        ));

        return header;
    }

    private View buildToolbar() {
        LinearLayout toolbar = new LinearLayout(this);
        toolbar.setOrientation(LinearLayout.HORIZONTAL);
        toolbar.setGravity(Gravity.CENTER_VERTICAL);
        toolbar.setPadding(dp(10), dp(8), dp(10), dp(8));
        toolbar.setBackgroundColor(Color.parseColor("#25152B"));

        previousButton = new Button(this);
        previousButton.setText("Anterior");
        previousButton.setAllCaps(false);
        previousButton.setEnabled(false);
        previousButton.setOnClickListener(v -> {
            if (currentPageIndex > 0) {
                renderPage(currentPageIndex - 1);
            }
        });
        toolbar.addView(previousButton);

        pageIndicator = new TextView(this);
        pageIndicator.setText("Página 0 / 0");
        pageIndicator.setTextColor(Color.WHITE);
        pageIndicator.setTextSize(TypedValue.COMPLEX_UNIT_SP, 14);
        pageIndicator.setGravity(Gravity.CENTER);
        LinearLayout.LayoutParams indicatorParams = new LinearLayout.LayoutParams(
            0,
            ViewGroup.LayoutParams.WRAP_CONTENT,
            1f
        );
        toolbar.addView(pageIndicator, indicatorParams);

        nextButton = new Button(this);
        nextButton.setText("Siguiente");
        nextButton.setAllCaps(false);
        nextButton.setEnabled(false);
        nextButton.setOnClickListener(v -> {
            if (currentPageIndex < pageCount - 1) {
                renderPage(currentPageIndex + 1);
            }
        });
        toolbar.addView(nextButton);

        return toolbar;
    }

    private View buildPageScroller() {
        ScrollView scrollView = new ScrollView(this);
        scrollView.setFillViewport(true);
        scrollView.setBackgroundColor(Color.parseColor("#100A10"));

        LinearLayout container = new LinearLayout(this);
        container.setOrientation(LinearLayout.VERTICAL);
        container.setGravity(Gravity.TOP | Gravity.CENTER_HORIZONTAL);
        container.setPadding(dp(10), dp(10), dp(10), dp(20));

        pageImageView = new ImageView(this);
        pageImageView.setBackgroundColor(Color.WHITE);
        pageImageView.setAdjustViewBounds(true);
        pageImageView.setScaleType(ImageView.ScaleType.FIT_CENTER);
        pageImageView.setLayerType(View.LAYER_TYPE_SOFTWARE, null);

        container.addView(pageImageView, new LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT,
            ViewGroup.LayoutParams.WRAP_CONTENT
        ));

        scrollView.addView(container, new ScrollView.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT,
            ViewGroup.LayoutParams.WRAP_CONTENT
        ));

        return scrollView;
    }

    private FrameLayout buildOverlay() {
        FrameLayout overlayLayout = new FrameLayout(this);
        overlayLayout.setBackgroundColor(Color.parseColor("#CC100A10"));

        LinearLayout content = new LinearLayout(this);
        content.setOrientation(LinearLayout.VERTICAL);
        content.setGravity(Gravity.CENTER_HORIZONTAL);
        content.setPadding(dp(24), dp(24), dp(24), dp(24));

        progressBar = new ProgressBar(this);
        content.addView(progressBar);

        statusText = new TextView(this);
        statusText.setText("Abriendo PDF...");
        statusText.setTextColor(Color.WHITE);
        statusText.setTextSize(TypedValue.COMPLEX_UNIT_SP, 16);
        statusText.setPadding(0, dp(16), 0, 0);
        content.addView(statusText);

        retryButton = new Button(this);
        retryButton.setText("Reintentar");
        retryButton.setAllCaps(false);
        retryButton.setVisibility(View.GONE);
        retryButton.setOnClickListener(v -> loadPdf());
        LinearLayout.LayoutParams retryParams = new LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.WRAP_CONTENT,
            ViewGroup.LayoutParams.WRAP_CONTENT
        );
        retryParams.topMargin = dp(16);
        content.addView(retryButton, retryParams);

        FrameLayout.LayoutParams contentParams = new FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.WRAP_CONTENT,
            ViewGroup.LayoutParams.WRAP_CONTENT
        );
        contentParams.gravity = Gravity.CENTER;
        overlayLayout.addView(content, contentParams);
        return overlayLayout;
    }

    private void loadPdf() {
        setLoadingState("Descargando PDF...", true, false);
        previousButton.setEnabled(false);
        nextButton.setEnabled(false);
        pageIndicator.setText("Página 0 / 0");
        recycleCurrentBitmap();
        pageImageView.setImageDrawable(null);

        executor.execute(() -> {
            try {
                pdfController.loadFromUrl(pdfUrl, getCacheDir());
                pageCount = pdfController.getPageCount();
                currentPageIndex = 0;

                if (pageCount <= 0) {
                    throw new IllegalStateException("El PDF no contiene páginas.");
                }

                runOnUiThread(() -> updatePageIndicator());
                renderPageInternal(0);
            } catch (Exception error) {
                error.printStackTrace();
                if (isDestroyed) return;

                runOnUiThread(() -> {
                    setLoadingState("No se pudo abrir el PDF.", false, true);
                    Toast.makeText(
                        PdfViewActivity.this,
                        "Error abriendo PDF: " + error.getMessage(),
                        Toast.LENGTH_LONG
                    ).show();
                });
            }
        });
    }

    private void renderPage(int pageIndex) {
        setLoadingState("Renderizando página " + (pageIndex + 1) + "...", true, false);
        executor.execute(() -> renderPageInternal(pageIndex));
    }

    private void renderPageInternal(int pageIndex) {
        try {
            DisplayMetrics metrics = getResources().getDisplayMetrics();
            int targetWidth = Math.max(1, metrics.widthPixels - dp(24));
            Bitmap bitmap = pdfController.renderPage(pageIndex, targetWidth);

            if (isDestroyed) {
                bitmap.recycle();
                return;
            }

            runOnUiThread(() -> showRenderedPage(bitmap, pageIndex));
        } catch (Exception error) {
            error.printStackTrace();
            if (isDestroyed) return;

            runOnUiThread(() -> {
                setLoadingState("No se pudo renderizar la página.", false, true);
                Toast.makeText(
                    PdfViewActivity.this,
                    "Error renderizando página: " + error.getMessage(),
                    Toast.LENGTH_LONG
                ).show();
            });
        }
    }

    private void showRenderedPage(Bitmap bitmap, int pageIndex) {
        recycleCurrentBitmap();
        currentBitmap = bitmap;
        currentPageIndex = pageIndex;

        pageImageView.setImageBitmap(bitmap);
        updatePageIndicator();
        previousButton.setEnabled(currentPageIndex > 0);
        nextButton.setEnabled(currentPageIndex < pageCount - 1);
        setLoadingState("", false, false);
    }

    private void updatePageIndicator() {
        pageIndicator.setText("Página " + (currentPageIndex + 1) + " / " + pageCount);
    }

    private void setLoadingState(String message, boolean loading, boolean canRetry) {
        statusText.setText(message == null || message.isEmpty() ? "Listo" : message);
        progressBar.setVisibility(loading ? View.VISIBLE : View.GONE);
        retryButton.setVisibility(canRetry ? View.VISIBLE : View.GONE);
        overlay.setVisibility((loading || canRetry) ? View.VISIBLE : View.GONE);
    }

    private void recycleCurrentBitmap() {
        if (currentBitmap != null && !currentBitmap.isRecycled()) {
            currentBitmap.recycle();
        }
        currentBitmap = null;
    }

    private int dp(int value) {
        return Math.round(TypedValue.applyDimension(
            TypedValue.COMPLEX_UNIT_DIP,
            value,
            getResources().getDisplayMetrics()
        ));
    }
}
