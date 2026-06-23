package bo.ati.aisia.pdf;

import android.graphics.Bitmap;
import android.graphics.Color;
import android.graphics.Matrix;
import android.graphics.pdf.PdfRenderer;
import android.os.ParcelFileDescriptor;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;

public class PdfDocumentController {
    private File cachedPdfFile;
    private ParcelFileDescriptor parcelFileDescriptor;
    private PdfRenderer pdfRenderer;

    public void loadFromUrl(String pdfUrl, File cacheDir) throws Exception {
        close();
        cachedPdfFile = downloadPdfToCache(pdfUrl, cacheDir);
        parcelFileDescriptor = ParcelFileDescriptor.open(
            cachedPdfFile,
            ParcelFileDescriptor.MODE_READ_ONLY
        );
        pdfRenderer = new PdfRenderer(parcelFileDescriptor);
    }

    public int getPageCount() {
        if (pdfRenderer == null) return 0;
        return pdfRenderer.getPageCount();
    }

    public Bitmap renderPage(int pageIndex, int targetWidth) throws Exception {
        if (pdfRenderer == null) {
            throw new IllegalStateException("El documento PDF no está listo.");
        }

        int safeIndex = Math.max(0, Math.min(pageIndex, pdfRenderer.getPageCount() - 1));
        PdfRenderer.Page page = pdfRenderer.openPage(safeIndex);

        try {
            int sourceWidth = Math.max(1, page.getWidth());
            int sourceHeight = Math.max(1, page.getHeight());
            int renderWidth = Math.max(1, targetWidth);
            float scale = (float) renderWidth / sourceWidth;
            int renderHeight = Math.max(1, Math.round(sourceHeight * scale));

            Bitmap bitmap = Bitmap.createBitmap(renderWidth, renderHeight, Bitmap.Config.ARGB_8888);
            bitmap.eraseColor(Color.WHITE);

            Matrix matrix = new Matrix();
            matrix.postScale(scale, scale);
            page.render(bitmap, null, matrix, PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY);
            return bitmap;
        } finally {
            page.close();
        }
    }

    public void close() {
        try {
            if (pdfRenderer != null) {
                pdfRenderer.close();
                pdfRenderer = null;
            }
        } catch (Exception ignored) {
        }

        try {
            if (parcelFileDescriptor != null) {
                parcelFileDescriptor.close();
                parcelFileDescriptor = null;
            }
        } catch (Exception ignored) {
        }

        if (cachedPdfFile != null && cachedPdfFile.exists()) {
            //noinspection ResultOfMethodCallIgnored
            cachedPdfFile.delete();
        }
        cachedPdfFile = null;
    }

    private File downloadPdfToCache(String sourceUrl, File cacheDir) throws Exception {
        HttpURLConnection connection = (HttpURLConnection) new URL(sourceUrl).openConnection();
        connection.setRequestMethod("GET");
        connection.setConnectTimeout(20000);
        connection.setReadTimeout(60000);
        connection.setInstanceFollowRedirects(true);
        connection.setRequestProperty("User-Agent", "AISIA-Android/1.0");
        connection.setRequestProperty("Accept", "application/pdf,*/*");
        connection.connect();

        int statusCode = connection.getResponseCode();
        if (statusCode < 200 || statusCode >= 300) {
            throw new IllegalStateException("Respuesta HTTP " + statusCode);
        }

        File pdfFile = File.createTempFile("aisia_rutina_", ".pdf", cacheDir);

        try (InputStream inputStream = connection.getInputStream();
             FileOutputStream outputStream = new FileOutputStream(pdfFile)) {
            byte[] buffer = new byte[8192];
            int read;
            while ((read = inputStream.read(buffer)) != -1) {
                outputStream.write(buffer, 0, read);
            }
            outputStream.flush();
        } finally {
            connection.disconnect();
        }

        return pdfFile;
    }
}
